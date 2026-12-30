using PetOmiPlatform.Application.Features.Admin.ReadModels;

namespace PetOmiPlatform.Application.Features.Admin.Interfaces;

public interface IAdminUserBehaviorReader
{
    Task<AdminUserBehaviorReadModel> ReadAsync(
        DateTime fromUtc,
        DateTime toExclusiveUtc,
        bool? isSynthetic,
        CancellationToken cancellationToken = default);
}
