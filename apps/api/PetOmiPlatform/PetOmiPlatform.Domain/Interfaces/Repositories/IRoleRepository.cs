using PetOmiPlatform.Domain.Models;

namespace PetOmiPlatform.Domain.Interfaces.Repositories;

public interface IRoleRepository
{
    Task<RoleOverviewData> GetRoleOverviewAsync();
}
