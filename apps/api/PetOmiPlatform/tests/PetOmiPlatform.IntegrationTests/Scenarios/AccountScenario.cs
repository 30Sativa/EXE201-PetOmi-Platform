using PetOmiPlatform.Application.Features.Auth.Command;
using PetOmiPlatform.IntegrationTests.Infrastructure;

namespace PetOmiPlatform.IntegrationTests.Scenarios;

public sealed class AccountScenario(ApiFixture fixture) : ScenarioTest(fixture)
{
    /// <summary>Tokens contain characters that mean something else in a link; about three in four have a plus sign.</summary>
    [SqlFact]
    public async Task Every_password_reset_link_works()
    {
        var user = await SignUpAsync("forgetful");
        for (var attempt = 0; attempt < 10; attempt++)
        {
            await Setup.PostAsync("/api/auth/forgot-password", new { email = user.Email });
            var token = Fixture.Factory.Emails.LastTokenFor(user.Email);
            var answer = await Setup.PostAsync("/api/auth/reset-password", new { token, newPassword = Password, confirmPassword = Password });
            Assert.True(answer!["success"]!.GetValue<bool>(), $"Link {attempt + 1} was refused.");
        }
    }

    [SqlFact]
    public async Task Sign_up_sign_in_and_session_lifecycle()
    {
        const string email = "linh@petomi.test";

        Api.Note("Registration");
        await Api.PostAsync("/api/auth/register", new { });
        await Api.PostAsync("/api/auth/register", new { email = "not-an-email", password = "1", confirmPassword = "2" });
        await Api.PostAsync("/api/auth/register", new { email, password = Password, confirmPassword = Password });
        await Api.PostAsync("/api/auth/register", new { email, password = Password, confirmPassword = Password });
        await Api.PostAsync("/api/auth/login", LoginBody(email));
        await Api.PostAsync("/api/auth/resend-verification", new { email });
        await Api.GetAsync("/api/auth/verify-email?token=unknown");

        Api.Note("Verification signs the user in");
        var verified = await Api.GetAsync($"/api/auth/verify-email?token={Uri.EscapeDataString(Fixture.Factory.Emails.LastTokenFor(email))}");
        await Api.GetAsync("/api/auth/me", Text(verified, "accessToken"));
        await Api.PostAsync("/api/auth/refresh-token", new { refreshToken = Text(verified, "refreshToken") });

        Api.Note("Sign in");
        await Api.PostAsync("/api/auth/login", LoginBody("nobody@petomi.test"));
        await Api.PostAsync("/api/auth/login", LoginBody(email, "Wrong!Passw0rd"));
        var first = await Api.PostAsync("/api/auth/login", LoginBody(email));
        var second = await Api.PostAsync("/api/auth/login", LoginBody(email));
        var otherDevice = await Api.PostAsync("/api/auth/login", LoginBody(email, device: "device-2"));

        Api.Note("Signing in again on a device revokes that device's previous token only");
        await Api.PostAsync("/api/auth/refresh-token", new { refreshToken = Text(first, "refreshToken") });
        var rotated = await Api.PostAsync("/api/auth/refresh-token", new { refreshToken = Text(second, "refreshToken") });
        var otherRotated = await Api.PostAsync("/api/auth/refresh-token", new { refreshToken = Text(otherDevice, "refreshToken") });

        Api.Note("A rotated token cannot be replayed");
        await Api.PostAsync("/api/auth/refresh-token", new { refreshToken = Text(second, "refreshToken") });
        await Api.PostAsync("/api/auth/refresh-token", new { refreshToken = "unknown" });

        var token = Text(rotated, "accessToken");

        Api.Note("Profile");
        await Api.GetAsync("/api/profile", token);
        await Api.PostAsync("/api/profile/complete", new { fullName = "Linh Tran", phone = "0901234567", gender = "Female", address = "Quận 1", avatarUrl = "https://cdn.test/a.png", avatarCloudinaryPublicId = "avatars/a" }, token);
        await Api.PostAsync("/api/profile/complete", new { fullName = "Linh Tran" }, token);
        await Api.PostAsync("/api/profile", new { fullName = "Linh Tran" }, token);
        await Api.PutAsync("/api/profile", new { fullName = "Linh Tran B", avatarUrl = "https://cdn.test/b.png", avatarCloudinaryPublicId = "avatars/b" }, token);
        await Api.GetAsync("/api/profile", token);
        await Api.GetAsync("/api/auth/me", token);

        Api.Note("Role switching needs a vet profile");
        await Api.PostAsync("/api/auth/toggle-role", new { targetRole = "Owner" }, token);
        await Api.PostAsync("/api/auth/toggle-role", new { targetRole = "Vet", clinicId = Guid.Empty }, token);
        await Api.PostAsync("/api/auth/toggle-role", new { targetRole = "Vet", clinicId = Guid.Parse("aaaaaaaa-0000-0000-0000-000000000001") }, token);
        await Api.PostAsync("/api/auth/set-password", new { newPassword = Password, confirmPassword = Password }, token);

        Api.Note("Password reset");
        await Api.PostAsync("/api/auth/forgot-password", new { email = "nobody@petomi.test" });
        await Api.PostAsync("/api/auth/forgot-password", new { email });
        var resetToken = Fixture.Factory.Emails.LastTokenFor(email);
        const string newPassword = "N3w!Passw0rd";
        await Api.PostAsync("/api/auth/reset-password", new { token = "unknown", newPassword, confirmPassword = newPassword });
        await Api.PostAsync("/api/auth/reset-password", new { token = resetToken, newPassword, confirmPassword = newPassword });
        await Api.PostAsync("/api/auth/reset-password", new { token = resetToken, newPassword, confirmPassword = newPassword });
        await Api.PostAsync("/api/auth/login", LoginBody(email));
        var afterReset = await Api.PostAsync("/api/auth/login", LoginBody(email, newPassword));

        Api.Note("Sign out");
        await Api.PostAsync("/api/auth/logout", new { refreshToken = Text(afterReset, "refreshToken") });
        await Api.PostAsync("/api/auth/logout", new { refreshToken = Text(afterReset, "refreshToken") }, token);
        await Api.PostAsync("/api/auth/refresh-token", new { refreshToken = Text(afterReset, "refreshToken") });
        await Api.PostAsync("/api/auth/logout-all", null, token);
        await Api.PostAsync("/api/auth/refresh-token", new { refreshToken = Text(otherRotated, "refreshToken") });

        Api.Note("Emails sent: " + string.Join(", ", Fixture.Factory.Emails.Sent.Where(sent => sent.To == email).Select(sent => $"{sent.Kind} -> {sent.To}")));
        Api.Note("Images deleted: " + string.Join(", ", Fixture.Factory.Cloudinary.DeletedPublicIds));

        Snapshot.Verify("account", Api.Transcript);
    }

    [SqlFact]
    public async Task Google_sign_in_creates_links_and_reuses_accounts()
    {
        await SignUpAsync("linked");
        await Setup.PostAsync("/api/auth/register", new { email = "pending@petomi.test", password = Password, confirmPassword = Password });

        Api.Note("New account, then the same device again, then another device");
        var first = await SendAsync(new GoogleLoginCommand("g-1|new@petomi.test", "10.0.0.1", "Browser"));
        var again = await SendAsync(new GoogleLoginCommand("g-1|new@petomi.test", "10.0.0.1", "Browser"));
        await SendAsync(new GoogleLoginCommand("g-1|new@petomi.test", null, ""));
        await Api.PostAsync("/api/auth/refresh-token", new { refreshToken = Token(first, "refreshToken") });
        await Api.PostAsync("/api/auth/refresh-token", new { refreshToken = Token(again, "refreshToken") });

        Api.Note("Existing accounts are linked, and a pending one is verified");
        await SendAsync(new GoogleLoginCommand("g-2|linked@petomi.test", "10.0.0.1", "Browser"));
        await SendAsync(new GoogleLoginCommand("g-3|pending@petomi.test", "10.0.0.1", "Browser"));
        await Api.PostAsync("/api/auth/login", LoginBody("pending@petomi.test"));

        Api.Note("Refused");
        await SendAsync(new GoogleLoginCommand("g-4|other@petomi.test|unverified", "10.0.0.1", "Browser"));
        await Fixture.Database.ExecuteAsync("UPDATE dbo.Users SET IsActive = 0 WHERE Email = @email", ("@email", "new@petomi.test"));
        await SendAsync(new GoogleLoginCommand("g-1|new@petomi.test", "10.0.0.1", "Browser"));

        Snapshot.Verify("google-sign-in", Api.Transcript);
    }

    private static string Token(System.Text.Json.Nodes.JsonNode? response, string property) =>
        response![property]!.GetValue<string>();
}
