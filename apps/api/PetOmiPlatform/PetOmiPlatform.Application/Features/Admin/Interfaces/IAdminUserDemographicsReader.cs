using PetOmiPlatform.Application.Features.Admin.ReadModels;

namespace PetOmiPlatform.Application.Features.Admin.Interfaces;

public interface IAdminUserDemographicsReader
{
    Task<AdminUserDemographicsReadModel> ReadAsync(
        DateOnly asOfDate,
        CancellationToken cancellationToken = default);
}
