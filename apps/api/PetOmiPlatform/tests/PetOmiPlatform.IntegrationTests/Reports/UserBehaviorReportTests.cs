using System.Text.Encodings.Web;
using System.Text.Json;
using PetOmiPlatform.Application.Features.Admin.Handler;
using PetOmiPlatform.Application.Features.Admin.Interfaces;
using PetOmiPlatform.Application.Features.Admin.Query;
using PetOmiPlatform.Application.Features.Admin.ReadModels;
using PetOmiPlatform.IntegrationTests.Infrastructure;

namespace PetOmiPlatform.IntegrationTests.Reports;

/// <summary>The numbers of the behaviour report for a made-up month, which needs more history than the API can create.</summary>
public sealed class UserBehaviorReportTests
{
    private static readonly DateTime From = new(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc);
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        WriteIndented = true,
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    [Theory]
    [InlineData("busy", 12)]
    [InlineData("quiet", 3)]
    [InlineData("empty", 0)]
    public async Task Report_is_calculated_from_the_activity_of_the_period(string name, int users)
    {
        var handler = new GetAdminUserBehaviorQueryHandler(new FakeReader(CreateActivity(users)));

        var report = await handler.Handle(new GetAdminUserBehaviorQuery(From, From.AddDays(9), "real"), CancellationToken.None);

        report.GeneratedAt = default;
        Snapshot.Verify($"user-behavior-{name}", JsonSerializer.Serialize(report, Json).ReplaceLineEndings() + Environment.NewLine);
    }

    /// <summary>User n is active on n different days, so the users spread over every segment.</summary>
    private static AdminUserBehaviorReadModel CreateActivity(int userCount)
    {
        string?[] intents = ["symptom", "Nutrition", null, "vaccine", "symptom", " ", "billing"];
        string[] questions = ["Mèo bỏ ăn", "  mèo   bỏ ăn ", "Chó tiêm phòng khi nào?", new string('a', 200), "", "Giá khám?"];
        var data = new AdminUserBehaviorReadModel();
        var nextId = 1;

        for (var user = 0; user < userCount; user++)
        {
            var userId = NewId();
            data.Users.Add(new(userId, $"user{user}@petomi.test", user % 3 == 0 ? null : $"User {user:00}", false, From.AddDays(user % 2 == 0 ? 1 : -30)));

            for (var pet = 0; pet < user % 3; pet++)
                data.Pets.Add(new(NewId(), userId, $"Pet {(user + pet) % 4}", From.AddDays(pet == 0 ? user % 8 : -10).AddHours(user)));

            for (var day = 0; day < Math.Min(user, 10); day++)
            {
                var time = From.AddDays(day).AddHours(8).AddMinutes(user);
                data.Sessions.Add(new(userId, time, day switch
                {
                    0 => null,
                    1 => time.AddHours(20),
                    2 => time.AddMinutes(-5),
                    _ => time.AddMinutes(7 * day + user)
                }));

                if (user % 4 == 1)
                    continue;

                var conversation = NewId();
                for (var message = 0; message < user % 5; message++)
                {
                    var index = user + day + message;
                    data.Messages.Add(new(NewId(), conversation, userId, "User", questions[index % questions.Length], intents[index % intents.Length], time.AddMinutes(message)));
                    data.Messages.Add(new(NewId(), conversation, userId, message % 2 == 0 ? "AI" : "assistant", "Answer", null, time.AddMinutes(message)));
                }

                if (day % 3 == 0)
                    data.MedicalNotes.Add(new(NewId(), userId, time));
                if (user > 6 && day % 4 == 0)
                    data.Reminders.Add(new(NewId(), userId, time));
            }
        }

        return data;

        Guid NewId() => new(nextId++, 0, 0, new byte[8]);
    }

    private sealed class FakeReader(AdminUserBehaviorReadModel data) : IAdminUserBehaviorReader
    {
        public Task<AdminUserBehaviorReadModel> ReadAsync(
            DateTime fromUtc,
            DateTime toExclusiveUtc,
            bool? isSynthetic,
            CancellationToken cancellationToken = default) => Task.FromResult(data);
    }
}
