using PetOmiPlatform.Application.Features.Admin.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Admin.Services.UserBehavior;

/// <summary>What owners ask the AI assistant about, and who asks most.</summary>
public static class ChatAnalysis
{
    public static AdminChatBehaviorAnalytics Analyze(
        UserBehaviorDataset dataset,
        IReadOnlyCollection<AdminUserBehaviorItem> users,
        int conversations)
    {
        var ownerMessages = dataset.OwnerMessages;
        var chatUsers = ownerMessages.Select(message => message.UserId).Distinct().Count();
        var topics = ownerMessages
            .GroupBy(message => NormalizeIntent(message.Intent), StringComparer.OrdinalIgnoreCase)
            .Select(group => new AdminChatTopicItem
            {
                Intent = group.Key,
                Label = IntentLabel(group.Key),
                Questions = group.Count(),
                Users = group.Select(message => message.UserId).Distinct().Count(),
                Percentage = Rate.Percentage(group.Count(), ownerMessages.Count)
            })
            .OrderByDescending(topic => topic.Questions)
            .ThenBy(topic => topic.Label)
            .Take(8)
            .ToList();

        var topQuestions = ownerMessages
            .Where(message => !string.IsNullOrWhiteSpace(message.Content))
            .GroupBy(message => NormalizeQuestion(message.Content), StringComparer.OrdinalIgnoreCase)
            .Select(group =>
            {
                var intent = NormalizeIntent(group
                    .Where(message => !string.IsNullOrWhiteSpace(message.Intent))
                    .GroupBy(message => message.Intent!, StringComparer.OrdinalIgnoreCase)
                    .OrderByDescending(intentGroup => intentGroup.Count())
                    .Select(intentGroup => intentGroup.Key)
                    .FirstOrDefault());

                return new AdminTopQuestionItem
                {
                    Question = Truncate(group.Key, 180),
                    Intent = intent,
                    IntentLabel = IntentLabel(intent),
                    AskCount = group.Count(),
                    Users = group.Select(message => message.UserId).Distinct().Count(),
                    LastAskedAt = group.Max(message => message.CreatedAt).ToString("O")
                };
            })
            .OrderByDescending(question => question.AskCount)
            .ThenByDescending(question => question.LastAskedAt)
            .Take(8)
            .ToList();

        var topUsers = users
            .Where(user => user.OwnerMessages > 0)
            .OrderByDescending(user => user.OwnerMessages)
            .ThenByDescending(user => user.Conversations)
            .Take(6)
            .Select(user => new AdminTopChatUserItem
            {
                UserId = user.UserId,
                Email = user.Email,
                FullName = user.FullName,
                Questions = user.OwnerMessages,
                Conversations = user.Conversations,
                ActiveDays = user.ActiveDays
            })
            .ToList();

        return new AdminChatBehaviorAnalytics
        {
            TotalQuestions = ownerMessages.Count,
            UniqueChatUsers = chatUsers,
            QuestionsPerChatUser = Rate.Average(ownerMessages.Count, chatUsers),
            QuestionsPerConversation = Rate.Average(ownerMessages.Count, conversations),
            TopTopics = topics,
            TopQuestions = topQuestions,
            TopUsers = topUsers
        };
    }

    private static string NormalizeQuestion(string content) =>
        string.Join(" ", content
            .Trim()
            .Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));

    private static string NormalizeIntent(string? intent) =>
        string.IsNullOrWhiteSpace(intent) ? "general" : intent.Trim().ToLowerInvariant();

    private static string IntentLabel(string intent) => intent switch
    {
        "nutrition" => "Dinh dưỡng",
        "symptom" => "Triệu chứng",
        "vaccine" => "Tiêm phòng",
        "emergency" => "Khẩn cấp",
        "appointment" => "Đặt lịch",
        "billing" => "Thanh toán",
        "grooming" => "Chăm sóc vệ sinh",
        "training" => "Huấn luyện",
        "behavior" => "Hành vi thú cưng",
        "product" => "Sản phẩm",
        _ => "Tư vấn chung"
    };

    private static string Truncate(string value, int maxLength) =>
        value.Length <= maxLength ? value : $"{value[..(maxLength - 1)]}…";
}
