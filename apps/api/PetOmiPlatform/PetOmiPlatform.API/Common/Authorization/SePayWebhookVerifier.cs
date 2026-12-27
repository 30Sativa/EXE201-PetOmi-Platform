using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Options;
using PetOmiPlatform.Infrastructure.Common.Settings;

namespace PetOmiPlatform.API.Common.Authorization;

/// <summary>Decides whether a webhook call really comes from SePay.</summary>
public sealed class SePayWebhookVerifier(IOptions<SePaySettings> options)
{
    private const string ApiKeyScheme = "Apikey ";

    private readonly SePaySettings _settings = options.Value;

    public bool IsGenuine(IHeaderDictionary headers, string payload) =>
        HasValidApiKey(headers) && (!_settings.RequireHmacSignature || HasValidSignature(headers, payload));

    private bool HasValidApiKey(IHeaderDictionary headers) =>
        !string.IsNullOrWhiteSpace(_settings.WebhookApiKey)
        && SecretComparer.AreEqual(_settings.WebhookApiKey, ReadApiKey(headers));

    private static string? ReadApiKey(IHeaderDictionary headers)
    {
        var authorization = headers.Authorization.FirstOrDefault();
        return authorization?.StartsWith(ApiKeyScheme, StringComparison.OrdinalIgnoreCase) == true
            ? authorization[ApiKeyScheme.Length..].Trim()
            : headers["X-SePay-ApiKey"].FirstOrDefault();
    }

    private bool HasValidSignature(IHeaderDictionary headers, string payload)
    {
        var timestamp = headers["X-SePay-Timestamp"].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(_settings.WebhookSecret) || !long.TryParse(timestamp, out var sentAt))
            return false;

        // An old signature may have been recorded and sent again.
        if (Math.Abs(DateTimeOffset.UtcNow.ToUnixTimeSeconds() - sentAt) > _settings.MaxTimestampSkewSeconds)
            return false;

        var hash = HMACSHA256.HashData(
            Encoding.UTF8.GetBytes(_settings.WebhookSecret),
            Encoding.UTF8.GetBytes($"{timestamp}.{payload}"));
        return SecretComparer.AreEqual($"sha256={Convert.ToHexStringLower(hash)}", headers["X-SePay-Signature"].FirstOrDefault());
    }
}
