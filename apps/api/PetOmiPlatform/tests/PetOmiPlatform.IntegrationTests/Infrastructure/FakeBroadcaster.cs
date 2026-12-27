using System.Collections.Concurrent;
using PetOmiPlatform.Application.Interfaces;

namespace PetOmiPlatform.IntegrationTests.Infrastructure;

/// <summary>Keeps the real-time messages that would go to connected clients.</summary>
public sealed class FakeBroadcaster : IChatResponseBroadcaster, INotificationBroadcaster
{
    public ConcurrentQueue<BroadcastMessage> Sent { get; } = new();

    public Task SendToUserAsync(string userId, string method, object payload, CancellationToken ct = default)
    {
        Sent.Enqueue(new BroadcastMessage(userId, method, payload));
        return Task.CompletedTask;
    }
}
