using PetOmiPlatform.IntegrationTests.Infrastructure;

namespace PetOmiPlatform.IntegrationTests.Scenarios;

public sealed class AdminScenario(ApiFixture fixture) : ScenarioTest(fixture)
{
    [SqlFact]
    public async Task Administrator_oversees_users_settings_and_feedback()
    {
        var admin = await SignUpAdminAsync();
        var user = await SignUpAsync("member");
        await Setup.PostAsync("/api/auth/register", new { email = "unverified@petomi.test", password = Password, confirmPassword = Password });
        await Setup.PostAsync("/api/clinic", new { clinicName = "Waiting", licenseNumber = "GP-9", licenseImageUrl = "https://cdn.test/l9.png" }, user.Token);

        Api.Note("Users and roles");
        await Api.GetAsync("/api/admin/users?page=1&pageSize=10", admin.Token);
        await Api.GetAsync("/api/admin/users?search=member&role=Owner&isActive=true", admin.Token);
        await Api.GetAsync("/api/admin/users", user.Token);
        await Api.PostAsync($"/api/admin/users/{user.UserId}/assign-admin", null, admin.Token);
        await Api.PostAsync($"/api/admin/users/{user.UserId}/revoke-admin", null, admin.Token);
        await Api.PostAsync($"/api/admin/users/{admin.UserId}/revoke-admin", null, admin.Token);
        await Api.PostAsync($"/api/admin/users/{user.UserId}/toggle-status", new { isActive = false }, admin.Token);
        await Api.PostAsync("/api/auth/login", LoginBody(user.Email));
        await Api.GetAsync("/api/admin/roles", admin.Token);

        Api.Note("Alerts and dashboard");
        await Api.GetAsync("/api/admin/alerts", admin.Token);
        await Api.GetAsync("/api/admin/dashboard", admin.Token);
        await Api.PostAsync($"/api/admin/users/{user.UserId}/toggle-status", new { isActive = true }, admin.Token);

        Api.Note("Settings");
        await Api.GetAsync("/api/admin/settings", admin.Token);
        await Api.PutAsync("/api/admin/settings/Unknown", new { value = "1" }, admin.Token);

        Api.Note("Website feedback");
        await Api.PostAsync("/api/website-feedback", new { category = "Bug", rating = 4, subject = "Nút bị lệch", message = "Nút đăng nhập bị lệch trên di động", pageUrl = "/login" }, user.Token);
        await Api.PostAsync("/api/website-feedback", new { category = "Unknown", rating = 9, subject = "", message = "" }, user.Token);
        await Api.GetAsync("/api/website-feedback/admin", admin.Token);
        await Api.GetAsync("/api/website-feedback/admin", user.Token);

        Api.Note("Behaviour analytics");
        await Api.GetAsync("/api/admin/user-behavior", admin.Token);
        await Api.GetAsync("/api/admin/user-behavior?origin=unknown", admin.Token);

        Api.Note("Audit log");
        await Api.GetAsync("/api/admin/audit-logs?page=1&pageSize=50", admin.Token);

        Snapshot.Verify("admin", Api.Transcript);
    }
}
