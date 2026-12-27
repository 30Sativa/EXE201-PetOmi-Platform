namespace PetOmiPlatform.Domain.Interfaces.Repositories
{
    public interface IUserRoleRepository
    {
        Task AddAsync(Guid userId, Guid roleId);
        Task<List<string>> GetRolesByUserIdAsync(Guid userId);
        Task<Dictionary<Guid, List<string>>> GetRolesByUserIdsAsync(IReadOnlyCollection<Guid> userIds);
        Task AddIfNotExistsAsync(Guid userId, Guid roleId);
        Task RemoveRoleAsync(Guid userId, Guid roleId);
    }
}
