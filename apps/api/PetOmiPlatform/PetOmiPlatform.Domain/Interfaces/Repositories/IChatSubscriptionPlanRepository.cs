using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Domain.Interfaces.Repositories;

/// <summary>The Free and Premium plans on offer.</summary>
public interface IChatSubscriptionPlanRepository
{
    Task<List<ChatSubscriptionPlanDomain>> GetActiveAsync();
    Task<ChatSubscriptionPlanDomain?> GetByCodeAsync(string code);
    Task<ChatSubscriptionPlanDomain?> GetByIdAsync(Guid planId);
}
