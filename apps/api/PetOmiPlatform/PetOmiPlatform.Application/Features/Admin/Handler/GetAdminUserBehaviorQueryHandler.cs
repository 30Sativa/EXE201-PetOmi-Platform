using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Admin.DTOs.Response;
using PetOmiPlatform.Application.Features.Admin.Interfaces;
using PetOmiPlatform.Application.Features.Admin.Query;
using PetOmiPlatform.Application.Features.Admin.Services.UserBehavior;

namespace PetOmiPlatform.Application.Features.Admin.Handler;

public sealed class GetAdminUserBehaviorQueryHandler
    : IRequestHandler<GetAdminUserBehaviorQuery, AdminUserBehaviorResponse>
{
    private readonly IAdminUserBehaviorReader _reader;

    public GetAdminUserBehaviorQueryHandler(IAdminUserBehaviorReader reader)
    {
        _reader = reader;
    }

    public async Task<AdminUserBehaviorResponse> Handle(
        GetAdminUserBehaviorQuery request,
        CancellationToken cancellationToken)
    {
        var todayUtc = DateTime.UtcNow.Date;
        var fromUtc = DateTime.SpecifyKind((request.FromDate ?? todayUtc.AddDays(-29)).Date, DateTimeKind.Utc);
        var toUtc = DateTime.SpecifyKind((request.ToDate ?? todayUtc).Date, DateTimeKind.Utc);

        if (toUtc < fromUtc)
            throw new BadRequestException("Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.");

        if ((toUtc - fromUtc).TotalDays > 366)
            throw new BadRequestException("Khoảng thống kê tối đa là 366 ngày.");

        var origin = (request.Origin ?? "all").Trim().ToLowerInvariant();
        if (origin is not ("all" or "real" or "synthetic"))
            throw new BadRequestException("Nguồn dữ liệu chỉ nhận 'all', 'real' hoặc 'synthetic'.");

        bool? isSynthetic = origin switch
        {
            "real" => false,
            "synthetic" => true,
            _ => null
        };

        var data = await _reader.ReadAsync(fromUtc, toUtc.AddDays(1), isSynthetic, cancellationToken);
        var dataset = new UserBehaviorDataset(data, fromUtc, toUtc);

        var users = UserEngagementAnalysis.Analyze(dataset);
        var dailyActivity = DailyActivityAnalysis.Analyze(dataset);
        var summary = Summarize(dataset, users, dailyActivity);
        var featureAdoption = AdoptionAnalysis.AnalyzeFeatures(users, summary);

        return new AdminUserBehaviorResponse
        {
            DataOrigin = origin.ToUpperInvariant(),
            DatasetLabel = origin switch
            {
                "real" => "Người dùng thường",
                "synthetic" => "Tập phân tích nội bộ",
                _ => "Toàn bộ người dùng"
            },
            FromDate = fromUtc.ToString("yyyy-MM-dd"),
            ToDate = toUtc.ToString("yyyy-MM-dd"),
            GeneratedAt = DateTime.UtcNow,
            Summary = summary,
            ChatAnalytics = ChatAnalysis.Analyze(dataset, users, summary.Conversations),
            Funnel = AdoptionAnalysis.AnalyzeFunnel(users),
            FeatureAdoption = featureAdoption,
            Segments = UserEngagementAnalysis.CountSegments(users),
            Insights = BehaviorInsights.Describe(summary, featureAdoption),
            DailyActivity = dailyActivity,
            Users = users
        };
    }

    private static AdminUserBehaviorSummary Summarize(
        UserBehaviorDataset dataset,
        IReadOnlyCollection<AdminUserBehaviorItem> users,
        IReadOnlyCollection<AdminUserBehaviorDailyItem> dailyActivity)
    {
        var activeUsers = users.Count(user => user.TotalActions > 0);
        var activatedUsers = users.Count(user => user.HasPet && user.UsedServiceInRange);
        var returningUsers = users.Count(user => user.IsReturning);

        return new AdminUserBehaviorSummary
        {
            UsersInDataset = users.Count,
            NewUsers = dataset.Users.Count(user => dataset.IsInPeriod(user.CreatedAt)),
            ActiveUsers = activeUsers,
            ActivatedUsers = activatedUsers,
            ReturningUsers = returningUsers,
            DormantUsers = users.Count - activeUsers,
            PetsCreated = dataset.PetsCreated.Count,
            Conversations = dataset.OwnerMessages.Select(message => message.ConversationId).Distinct().Count(),
            OwnerMessages = dataset.OwnerMessages.Count,
            AiResponses = dataset.AiResponses.Count,
            MedicalNotes = dataset.MedicalNotes.Count,
            RemindersCreated = dataset.Reminders.Count,
            TotalSessions = dataset.Sessions.Count,
            AverageSessionMinutes = AverageSessionMinutes(dataset),
            AverageDailyActiveUsers = Math.Round((decimal)dailyActivity.Average(day => day.ActiveUsers), 1),
            EngagementRate = Rate.Percentage(activeUsers, users.Count),
            ActivationRate = Rate.Percentage(activatedUsers, users.Count),
            ReturnRate = Rate.Percentage(returningUsers, activeUsers)
        };
    }

    private static decimal AverageSessionMinutes(UserBehaviorDataset dataset)
    {
        // Longer sessions were most likely left open and would distort the average.
        const int longestSessionMinutes = 480;

        var durations = dataset.Sessions
            .Where(session => session.LogoutAt >= session.CreatedAt)
            .Select(session => (decimal)(session.LogoutAt!.Value - session.CreatedAt).TotalMinutes)
            .Where(minutes => minutes <= longestSessionMinutes)
            .ToList();
        return durations.Count == 0 ? 0 : Math.Round(durations.Average(), 1);
    }
}
