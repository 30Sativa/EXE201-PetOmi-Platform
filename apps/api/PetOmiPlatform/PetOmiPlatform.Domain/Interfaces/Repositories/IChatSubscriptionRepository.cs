using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Models;

namespace PetOmiPlatform.Domain.Interfaces.Repositories;

/// <summary>
/// Premium subscriptions of pet owners. One subscription covers all pets of its owner.
/// </summary>
public interface IChatSubscriptionRepository
{
    Task<ChatSubscriptionDomain?> GetActiveByOwnerAsync(Guid ownerUserId, DateTime utcNow);
    /// <summary>The subscription to renew, whether or not it is still running.</summary>
    Task<ChatSubscriptionDomain?> GetLatestByOwnerAsync(Guid ownerUserId);
    Task<List<OwnerChatSubscriptionItem>> GetItemsByOwnerAsync(Guid ownerUserId, DateTime utcNow);
    /// <summary>Each owner gets one free trial.</summary>
    Task<bool> HasAnyTrialAsync(Guid ownerUserId);
    Task AddAsync(ChatSubscriptionDomain subscription);
    /// <summary>Saves at once; false when another request created a subscription first.</summary>
    Task<bool> TryAddTrialAsync(ChatSubscriptionDomain subscription, CancellationToken cancellationToken);
    Task UpdateAsync(ChatSubscriptionDomain subscription);
}
