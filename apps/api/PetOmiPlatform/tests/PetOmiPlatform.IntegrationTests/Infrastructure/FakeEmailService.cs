using System.Collections.Concurrent;
using Microsoft.AspNetCore.WebUtilities;
using PetOmiPlatform.Application.Interfaces;

namespace PetOmiPlatform.IntegrationTests.Infrastructure;

public sealed class FakeEmailService : IEmailService
{
    public ConcurrentQueue<SentEmail> Sent { get; } = new();

    public Task SendEmailVerificationAsync(string toEmail, string verificationLink) =>
        Record("verification", toEmail, verificationLink);

    public Task SendPasswordResetAsync(string toEmail, string resetLink) =>
        Record("password-reset", toEmail, resetLink);

    public Task SendReminderEmailAsync(string toEmail, string title, string message, string? reminderType) =>
        Record("reminder", toEmail, title);

    /// <summary>The token of the last link, as the page that the link opens reads it.</summary>
    public string LastTokenFor(string email)
    {
        var link = Sent.Last(message => message.To.Equals(email, StringComparison.OrdinalIgnoreCase)).Content;
        return QueryHelpers.ParseQuery(link[link.IndexOf('?')..])["token"].ToString();
    }

    private Task Record(string kind, string to, string content)
    {
        Sent.Enqueue(new SentEmail(kind, to, content));
        return Task.CompletedTask;
    }
}
