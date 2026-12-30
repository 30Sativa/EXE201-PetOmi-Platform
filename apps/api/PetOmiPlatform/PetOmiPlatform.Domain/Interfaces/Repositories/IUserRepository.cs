using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.ValueObjects;

namespace PetOmiPlatform.Domain.Interfaces.Repositories;

public interface IUserRepository
{
    Task<UserDomain?> GetByEmailAsync(Email email);

    Task<UserDomain?> GetByNormalizedEmail(string normalizedEmail);
    Task<UserDomain?> GetByIdAsync(Guid userId);

    Task<Dictionary<Guid, UserDomain>> GetByIdsAsync(IReadOnlyCollection<Guid> userIds);

    Task AddAsync(UserDomain user);

    Task UpdateAsync(UserDomain user);

    Task<int> CountAllAsync();

    Task<Dictionary<string, int>> GetUserCountByRoleAsync();

    Task<Dictionary<string, int>> GetUserCreatedTrendAsync(int days = 30);

    Task<int> CountByIsActiveAsync(bool isActive);

    Task<int> CountByEmailVerifiedAsync(bool emailVerified);

    Task<(List<UserDomain> Items, int TotalCount)> GetAdminPagedAsync(string? search, bool? isActive, string? role, int page, int pageSize);
}
