using System.Net;
using System.Text.Json.Nodes;
using PetOmiPlatform.Infrastructure.BackgroundServices;
using PetOmiPlatform.IntegrationTests.Infrastructure;

namespace PetOmiPlatform.IntegrationTests.Scenarios;

/// <summary>What the hosted services do between requests. The factory does not start them, so each test runs one.</summary>
public sealed class BackgroundWorkScenario(ApiFixture fixture) : ScenarioTest(fixture)
{
    [SqlFact]
    public async Task Due_reminders_are_sent_and_repeated()
    {
        var owner = await SignUpAsync("reminded");
        var dueAt = DateTime.UtcNow.AddHours(-36);
        var reminders = new (string Title, string? RepeatRule, DateTime? RepeatUntil)[]
        {
            ("Once", null, null),
            ("Daily", """{"Type":"Daily"}""", null),
            ("Every two weeks", """{"Type":"Weekly","Interval":2}""", null),
            ("Monthly", """{"Type":"Monthly"}""", null),
            ("Daily until yesterday", """{"Type":"Daily"}""", dueAt.AddDays(1)),
            ("Unreadable rule", "every day", null),
            // Known defect, kept as recorded behaviour: the web app writes "type" in lower case,
            // which the server does not recognise, so its reminders are sent once and never repeat.
            ("Daily, as the web app writes it", """{"type":"Daily"}""", null)
        };
        foreach (var (title, repeatRule, repeatUntil) in reminders)
            await Setup.PostAsync("/api/reminders", new { title, reminderType = "Custom", remindAt = DateTime.UtcNow.AddDays(1), repeatRule, repeatUntil }, owner.Token);
        var muted = await Setup.PostAsync("/api/reminders", new { title = "Muted", reminderType = "Custom", remindAt = DateTime.UtcNow.AddDays(1) }, owner.Token);
        await Setup.PostAsync($"/api/reminders/{Id(muted, "reminderId")}/toggle", null, owner.Token);
        await Fixture.Database.ExecuteAsync("UPDATE dbo.Reminders SET RemindAt = @dueAt", ("@dueAt", dueAt));

        await RunWorkerAsync<ReminderProcessorService>(async () =>
            (await ListAsync()).Count(reminder => Value(reminder, "status") == "Sent") == reminders.Length);

        var all = await ListAsync();
        foreach (var title in reminders.Select(reminder => reminder.Title).Append("Muted"))
        {
            var occurrences = all.Where(reminder => Value(reminder, "title") == title)
                .OrderBy(reminder => reminder["remindAt"]!.GetValue<DateTime>())
                .Select(reminder =>
                {
                    var remindAt = reminder["remindAt"]!.GetValue<DateTime>();
                    var due = Math.Abs((remindAt - dueAt.AddMonths(1)).TotalMinutes) < 1
                        ? "one month"
                        : $"{Math.Round(Math.Abs((remindAt - dueAt).TotalDays), 2)} days";
                    return $"{Value(reminder, "status")} after {due}";
                });
            Api.Note($"{title}: {string.Join(", ", occurrences)}");
        }

        foreach (var email in Fixture.Factory.Emails.Sent.Where(email => email.Kind == "reminder").OrderBy(email => email.Content, StringComparer.Ordinal))
            Api.Note($"Email to {email.To}: {email.Content}");
        await Api.RecordAsync("Real-time message", () => Task.FromResult(BroadcastsTo(owner).Single(message => message.Payload.ToString()!.Contains("title = Once"))));

        Snapshot.Verify("background-reminders", Api.Transcript);

        async Task<List<JsonNode>> ListAsync() =>
            Data(await Setup.GetAsync("/api/reminders?page=1&pageSize=100", owner.Token)) switch
            {
                JsonArray items => items.Select(item => item!).ToList(),
                var page => page["items"]!.AsArray().Select(item => item!).ToList()
            };
    }

    /// <summary>The AI service may already have the message, and then answers through the webhook after the restart.</summary>
    [SqlFact]
    public async Task Stopping_the_api_does_not_fail_the_message_in_progress()
    {
        var owner = await SignUpAsync("restarted");
        var sent = await Setup.PostAsync("/api/chat/messages", new { content = "Sent before the restart" }, owner.Token);
        Fixture.Factory.AiService.NeverAnswers = true;

        try
        {
            await RunWorkerAsync<AiBackgroundService>(() =>
                Task.FromResult(Fixture.Factory.AiService.LastRequest?.Contains("Sent before the restart") == true));
        }
        finally
        {
            Fixture.Factory.AiService.NeverAnswers = false;
        }

        var messages = await Setup.GetAsync($"/api/chat/conversations/{Find(sent, "conversationId")}/messages", owner.Token);
        Assert.Equal("Pending", Assert.Single(Data(messages).AsArray())!["status"]!.GetValue<string>());
        Assert.Empty(BroadcastsTo(owner));
    }

    [SqlFact]
    public async Task Chat_messages_are_handed_to_the_ai_service()
    {
        var owner = await SignUpAsync("asking");
        var petId = Id(await Setup.PostAsync("/api/pets", new { name = "Mun", species = "Cat" }, owner.Token), "petId");

        Api.Note("The AI service takes the message");
        await Api.PostAsync("/api/chat/messages", new { content = "Mèo bỏ ăn", petId }, owner.Token);
        await RunWorkerAsync<AiBackgroundService>(() => Task.FromResult(Fixture.Factory.AiService.LastRequest?.Contains(petId.ToString()) == true));
        await Api.RecordAsync("What the AI service receives", () => Task.FromResult(JsonNode.Parse(Fixture.Factory.AiService.LastRequest!)));

        Api.Note("The AI service is down");
        Fixture.Factory.AiService.Status = HttpStatusCode.InternalServerError;
        var sent = await Api.PostAsync("/api/chat/messages", new { content = "Mèo nôn", petId }, owner.Token);
        var conversation = $"/api/chat/conversations/{Find(sent, "conversationId")}/messages";
        await RunWorkerAsync<AiBackgroundService>(async () =>
            (await Setup.GetAsync(conversation, owner.Token))!.ToJsonString().Contains("Failed"));
        await Api.GetAsync(conversation, owner.Token);
        await WaitUntilAsync(() => Task.FromResult(BroadcastsTo(owner).Any()));
        await Api.RecordAsync("Real-time messages", () => Task.FromResult(BroadcastsTo(owner)));

        Snapshot.Verify("background-ai", Api.Transcript);
    }

    [SqlFact]
    public async Task Unpaid_premium_payments_expire()
    {
        var admin = await SignUpAdminAsync("cashier");
        var owner = await SignUpAsync("undecided");
        await Setup.PostAsync(
            "/api/admin/chat-subscriptions/vouchers",
            new { code = "HALF", name = "Half", discountType = "Percent", discountValue = 50, usageLimit = 1, isActive = true },
            admin.Token);
        await Setup.PostAsync("/api/chat/subscription/payments", new { planCode = "premium", voucherCode = "HALF" }, owner.Token);
        await Fixture.Database.ExecuteAsync(
            "UPDATE dbo.ChatSubscriptionPayments SET ExpiresAt = DATEADD(minute, -1, SYSUTCDATETIME()) WHERE OwnerUserID = @owner",
            ("@owner", owner.UserId));

        await RunWorkerAsync<ChatSubscriptionPaymentExpiryService>(async () =>
            (await Setup.GetAsync("/api/admin/chat-subscriptions?take=20", admin.Token))!.ToJsonString().Contains("Expired"));

        await Api.GetAsync("/api/admin/chat-subscriptions?take=20", admin.Token);

        Snapshot.Verify("background-payment-expiry", Api.Transcript);
    }

    private IEnumerable<BroadcastMessage> BroadcastsTo(Actor actor) =>
        Fixture.Factory.Broadcasts.Sent.Where(message => message.UserId == actor.UserId.ToString());

    private static string? Value(JsonNode node, string property) => node[property]?.GetValue<string>();
}
