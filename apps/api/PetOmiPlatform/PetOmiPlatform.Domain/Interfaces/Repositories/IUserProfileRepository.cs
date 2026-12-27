using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Domain.Interfaces.Repositories
{
    public interface IUserProfileRepository
    {
        Task<UserProfileDomain?> GetByUserIdAsync(Guid userId);
        Task<Dictionary<Guid, UserProfileDomain>> GetByUserIdsAsync(IReadOnlyCollection<Guid> userIds);
        Task AddAsync(UserProfileDomain profile);
        Task UpdateAsync(UserProfileDomain profile);
    }
}
