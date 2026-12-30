using PetOmiPlatform.Application.Common.Models;

namespace PetOmiPlatform.Application.Interfaces;

public interface IChatSubscriptionAccessService
{
    Task<ChatSubscriptionAccessResult> GetAccessAsync(
        Guid ownerUserId,
        Guid? petId,
        CancellationToken cancellationToken = default);
}
