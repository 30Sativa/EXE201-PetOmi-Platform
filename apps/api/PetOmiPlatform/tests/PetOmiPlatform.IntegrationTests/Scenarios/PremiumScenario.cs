using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using PetOmiPlatform.IntegrationTests.Infrastructure;

namespace PetOmiPlatform.IntegrationTests.Scenarios;

public sealed class PremiumScenario(ApiFixture fixture) : ScenarioTest(fixture)
{
    private int _transactionId = 1000;

    [SqlFact]
    public async Task Premium_is_bought_with_transfers_vouchers_and_trials()
    {
        var admin = await SignUpAdminAsync();
        var owner = await SignUpAsync("buyer");
        var other = await SignUpAsync("other");
        var petId = Id(await Setup.PostAsync("/api/pets", new { name = "Milo", species = "Dog" }, owner.Token), "petId");

        Api.Note("Free plan and offers");
        await Api.GetAsync("/api/chat/subscription/status", owner.Token);
        await Api.GetAsync($"/api/chat/subscription/status?petId={petId}", owner.Token);
        await Api.GetAsync($"/api/chat/subscription/status?petId={petId}", other.Token);
        await Api.GetAsync("/api/promotions/offers", owner.Token);
        await Api.GetAsync("/api/promotions/referral", owner.Token);

        Api.Note("Asking twice returns the same open payment; changing the order replaces it");
        await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "free" }, owner.Token);
        await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "unknown" }, owner.Token);
        var open = await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "premium" }, owner.Token);
        await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "premium" }, owner.Token);
        var payment = await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "premium", petId }, owner.Token);
        await Api.GetAsync($"/api/chat/subscription/payments/{Id(open, "paymentId")}", owner.Token);
        await Api.GetAsync($"/api/chat/subscription/payments/{Id(payment, "paymentId")}", other.Token);

        Api.Note("Transfers that must not activate Premium");
        await Api.SendAsync(HttpMethod.Post, "/api/webhooks/sepay", Transfer(payment, 1));
        await Api.SendAsync(HttpMethod.Post, "/api/webhooks/sepay", Transfer(payment, 1), null, ("Authorization", "Apikey wrong"));
        await PayAsync(Transfer(open, Amount(open)));
        await PayAsync(Transfer(payment, 1));
        await PayAsync(Transfer(payment, Amount(payment), transferType: "out"));
        await PayAsync(Transfer(payment, Amount(payment), account: "000"));
        await Api.GetAsync($"/api/chat/subscription/payments/{Id(payment, "paymentId")}", owner.Token);

        Api.Note("The matching transfer activates it once, even when the webhook is repeated");
        var transfer = Transfer(payment, Amount(payment));
        await PayAsync(transfer);
        await PayAsync(transfer);
        await Api.GetAsync($"/api/chat/subscription/payments/{Id(payment, "paymentId")}", owner.Token);
        await Api.GetAsync("/api/chat/subscription/status", owner.Token);

        Api.Note("Vouchers");
        await Api.PostAsync("/api/admin/chat-subscriptions/vouchers", Voucher("SAVE20", "Percent", 20, usageLimit: 1), admin.Token);
        await Api.PostAsync("/api/admin/chat-subscriptions/vouchers", Voucher("save 20", "Percent", 10), admin.Token);
        await Api.PostAsync("/api/admin/chat-subscriptions/vouchers", Voucher("BAD", "Gift", 10), admin.Token);
        var free = await Api.PostAsync("/api/admin/chat-subscriptions/vouchers", Voucher("FREE100", "FixedAmount", 10000000), admin.Token);
        var fixedAmount = await Api.PostAsync("/api/admin/chat-subscriptions/vouchers", Voucher("MINUS10K", "FixedAmount", 10000), admin.Token);
        await Api.PutAsync($"/api/admin/chat-subscriptions/vouchers/{Id(fixedAmount, "voucherId")}", Voucher("MINUS15K", "FixedAmount", 15000), admin.Token);
        await Api.PostAsync($"/api/admin/chat-subscriptions/vouchers/{Id(fixedAmount, "voucherId")}/toggle", new { isActive = false }, admin.Token);
        await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "premium", voucherCode = "MINUS15K" }, owner.Token);
        await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "premium", voucherCode = "NOPE" }, owner.Token);

        Api.Note("A reserved voucher is released when its payment is replaced and used when it is paid");
        await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "premium", voucherCode = "SAVE20" }, owner.Token);
        await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "premium", voucherCode = "SAVE20" }, other.Token);
        await Api.GetAsync("/api/admin/chat-subscriptions/vouchers", admin.Token);
        await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "premium" }, owner.Token);
        await Api.GetAsync("/api/admin/chat-subscriptions/vouchers", admin.Token);
        var discounted = await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "premium", voucherCode = "save20" }, owner.Token);
        await PayAsync(Transfer(discounted, Amount(discounted)));
        await Api.GetAsync("/api/chat/subscription/status", owner.Token);
        await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "premium", voucherCode = "SAVE20" }, other.Token);

        Api.Note("An expired payment releases its voucher and can no longer be paid");
        var expiring = await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "premium", voucherCode = "MINUS15K" }, other.Token);
        await Api.PostAsync($"/api/admin/chat-subscriptions/vouchers/{Id(fixedAmount, "voucherId")}/toggle", new { isActive = true }, admin.Token);
        expiring = await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "premium", voucherCode = "MINUS15K" }, other.Token);
        await Fixture.Database.ExecuteAsync(
            "UPDATE dbo.ChatSubscriptionPayments SET CreatedAt = DATEADD(HOUR, -2, CreatedAt), ExpiresAt = DATEADD(HOUR, -1, GETUTCDATE()) WHERE PaymentID = @id",
            ("@id", Id(expiring, "paymentId")));
        await PayAsync(Transfer(expiring, Amount(expiring)));
        await Api.GetAsync($"/api/chat/subscription/payments/{Id(expiring, "paymentId")}", other.Token);

        Api.Note("A trial is given once, and only before the first purchase");
        await Api.PostAsync("/api/promotions/trial/activate", null, owner.Token);
        await Api.PostAsync("/api/promotions/trial/activate", null, other.Token);
        await Api.PostAsync("/api/promotions/trial/activate", null, other.Token);
        await Api.GetAsync("/api/promotions/offers", other.Token);

        Api.Note("A full discount needs no transfer and extends the subscription");
        await Api.PostAsync("/api/chat/subscription/payments", new { planCode = "premium", voucherCode = "FREE100" }, other.Token);
        await Api.GetAsync("/api/chat/subscription/status", other.Token);

        Api.Note("Administration");
        await Api.DeleteAsync($"/api/admin/chat-subscriptions/vouchers/{Id(free, "voucherId")}", admin.Token);
        await Api.GetAsync("/api/admin/chat-subscriptions?take=20", admin.Token);
        await Api.GetAsync("/api/admin/chat-subscriptions/export", admin.Token);
        await Api.GetAsync("/api/admin/chat-subscriptions/export?fromDate=2026-02-01&toDate=2026-01-01", admin.Token);

        Snapshot.Verify("premium", Api.Transcript);
    }

    [SqlFact]
    public async Task Signed_bank_webhooks_are_verified()
    {
        const string secret = "webhook-signing-secret";
        var signed = Fixture.CreateRecorder(("SePay:RequireHmacSignature", "true"), ("SePay:WebhookSecret", secret));
        var transfer = new { id = 1, gateway = "TPBank", accountNumber = "1", content = "nothing to match", transferType = "in", transferAmount = 1 };
        var payload = JsonSerializer.Serialize(transfer, JsonSerializerOptions.Web);
        var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();

        await SendAsync("Valid signature", now.ToString(), Sign(secret, now));
        await SendAsync("Signed with another secret", now.ToString(), Sign("other", now));
        await SendAsync("Signed for another time", now.ToString(), Sign(secret, now - 1));
        await SendAsync("Too old", (now - 400).ToString(), Sign(secret, now - 400));
        await SendAsync("Time is not a number", "today", Sign(secret, now));
        await SendAsync("No signature", now.ToString(), "");
        await SendAsync("Valid signature but wrong key", now.ToString(), Sign(secret, now), ("X-SePay-ApiKey", "wrong"));
        await SendAsync("Valid signature and the key in its own header", now.ToString(), Sign(secret, now), ("X-SePay-ApiKey", PetOmiApiFactory.SePayApiKey));

        signed.Note("No secret configured");
        var unconfigured = Fixture.CreateRecorder(("SePay:RequireHmacSignature", "true"), ("SePay:WebhookSecret", ""));
        await unconfigured.SendAsync(HttpMethod.Post, "/api/webhooks/sepay", transfer, null, ("Authorization", $"Apikey {PetOmiApiFactory.SePayApiKey}"));

        Snapshot.Verify("signed-webhooks", signed.Transcript + unconfigured.Transcript);

        string Sign(string key, long timestamp) =>
            "sha256=" + Convert.ToHexStringLower(HMACSHA256.HashData(Encoding.UTF8.GetBytes(key), Encoding.UTF8.GetBytes($"{timestamp}.{payload}")));

        Task SendAsync(string name, string timestamp, string signature, (string, string)? apiKey = null)
        {
            signed.Note(name);
            return signed.SendAsync(HttpMethod.Post, "/api/webhooks/sepay", transfer, null,
                apiKey ?? ("Authorization", $"Apikey {PetOmiApiFactory.SePayApiKey}"),
                ("X-SePay-Timestamp", timestamp),
                ("X-SePay-Signature", signature));
        }
    }

    [SqlFact]
    public async Task Chat_messages_are_counted_answered_and_cancelled()
    {
        var owner = await SignUpAsync("chatter");
        var other = await SignUpAsync("listener");
        var petId = Id(await Setup.PostAsync("/api/pets", new { name = "Mun", species = "Cat" }, owner.Token), "petId");

        Api.Note("Sending");
        await Api.PostAsync("/api/chat/messages", new { content = "" }, owner.Token);
        var sent = await Api.PostAsync("/api/chat/messages", new { content = "Mèo bỏ ăn", petId }, owner.Token);
        await Api.PostAsync("/api/chat/messages", new { content = "Mèo bỏ ăn", petId }, other.Token);
        var messageId = Find(sent, "messageId");
        var conversationId = Find(sent, "conversationId");
        await Api.GetAsync("/api/chat/conversations", owner.Token);
        await Api.GetAsync($"/api/chat/conversations/{conversationId}/messages", owner.Token);
        await Api.GetAsync($"/api/chat/conversations/{conversationId}/messages", other.Token);

        Api.Note("The AI service answers through the webhook");
        var answer = new
        {
            message_id = messageId, user_id = owner.UserId, conversation_id = conversationId, response = "Hãy theo dõi thêm.", status = "completed",
            intent = "symptom", urgency_level = "high", rag_used = true, chunks_used = 2, vet_recommendation = "Đưa đi khám nếu quá 24 giờ", model = "test-model",
            tokens_input = 10, tokens_output = 20, sources = new[] { new { url = "https://vet.test", title = "Guide", snippet = "..." } }
        };
        await Api.PostAsync("/api/chat/webhook/ai-response", answer);
        await Api.SendAsync(HttpMethod.Post, "/api/chat/webhook/ai-response", answer, null, ("X-Webhook-Secret", PetOmiApiFactory.InternalApiKey));
        await Api.GetAsync($"/api/chat/conversations/{conversationId}/messages", owner.Token);
        await Api.SendAsync(HttpMethod.Get, $"/internal/ai/conversations/{conversationId}/recent-messages", null, null, ("X-Api-Key", PetOmiApiFactory.InternalApiKey));

        Api.Note("Cancelling");
        var second = await Api.PostAsync("/api/chat/messages", new { content = "Thôi khỏi", conversationId, petId }, owner.Token);
        await Api.PostAsync($"/api/chat/messages/{Find(second, "messageId")}/cancel", null, other.Token);
        await Api.PostAsync($"/api/chat/messages/{Find(second, "messageId")}/cancel", null, owner.Token);
        await Api.GetAsync("/api/chat/subscription/status", owner.Token);

        Api.Note("The free quota is a hard limit");
        for (var sentSoFar = 2; sentSoFar < 200; sentSoFar++)
        {
            var response = await Setup.PostAsync("/api/chat/messages", new { content = $"Câu hỏi {sentSoFar}", conversationId, petId }, owner.Token);
            if (response?["success"]?.GetValue<bool>() != true)
                break;
        }

        await Api.PostAsync("/api/chat/messages", new { content = "Thêm một câu", conversationId, petId }, owner.Token);
        await Api.GetAsync("/api/chat/subscription/status", owner.Token);

        Snapshot.Verify("chat", Api.Transcript);
    }

    private static object Voucher(string code, string discountType, decimal value, int? usageLimit = null) => new
    {
        code, name = $"Voucher {code}", description = "Test", discountType, discountValue = value, usageLimit, isActive = true
    };

    private static decimal Amount(JsonNode? payment) => Data(payment)["amount"]!.GetValue<decimal>();

    private object Transfer(JsonNode? payment, decimal amount, string transferType = "in", string account = PetOmiApiFactory.PlatformAccountNo) => new
    {
        id = _transactionId++, gateway = "TPBank", transactionDate = "2026-01-01 10:00:00", accountNumber = account,
        content = $"CK {Text(payment, "paymentReference")} FT123", transferType, transferAmount = amount, referenceCode = "FT123"
    };

    private Task<JsonNode?> PayAsync(object transfer) =>
        Api.SendAsync(HttpMethod.Post, "/api/webhooks/sepay", transfer, null, ("Authorization", $"Apikey {PetOmiApiFactory.SePayApiKey}"));
}
