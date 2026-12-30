using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Services;

/// <summary>Gives an owner Premium after a payment, whether it was made by transfer or covered by a voucher.</summary>
public sealed class PremiumActivator(IChatSubscriptionRepository subscriptionRepository)
{
    /// <summary>
    /// An owner has one subscription for all pets: an existing one is extended, otherwise the first is created.
    /// </summary>
    public async Task<ChatSubscriptionDomain> ActivateAsync(
        Guid ownerUserId,
        ChatSubscriptionPlanDomain plan,
        DateTime utcNow)
    {
        var subscription = await subscriptionRepository.GetLatestByOwnerAsync(ownerUserId);
        if (subscription != null)
        {
            subscription.Renew(plan.Id, utcNow, plan.BillingCycleDays);
            await subscriptionRepository.UpdateAsync(subscription);
            return subscription;
        }

        subscription = ChatSubscriptionDomain.CreateOwnerAccount(
            ownerUserId: ownerUserId,
            planId: plan.Id,
            startsAtUtc: utcNow,
            billingCycleDays: plan.BillingCycleDays);
        await subscriptionRepository.AddAsync(subscription);
        return subscription;
    }
}
