using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Interfaces;

namespace PetOmiPlatform.IntegrationTests.Infrastructure;

/// <summary>Treats the access token as the Google account: "key|email" or "key|email|unverified".</summary>
public sealed class FakeGoogleAuthService : IGoogleAuthService
{
    public Task<GoogleUserInfo> GetUserInfoAsync(string accessToken)
    {
        var parts = accessToken.Split('|');
        return Task.FromResult(new GoogleUserInfo(parts[0], parts[1], parts.Length < 3, "Google User"));
    }
}
