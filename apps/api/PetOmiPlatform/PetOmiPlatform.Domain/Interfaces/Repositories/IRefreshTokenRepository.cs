using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Domain.Interfaces.Repositories
{
    public interface IRefreshTokenRepository
    {
        Task AddAsync(RefreshTokenDomain refreshToken);
        Task<RefreshTokenDomain?> GetByTokenHashAsync(string tokenHash);

        //Dùng cho logout, revoke token, check reuse attack
        Task<List<RefreshTokenDomain>> GetActiveTokensByUserIdAsync(Guid userId);
        Task UpdateAsync(RefreshTokenDomain refreshToken);

        Task<RefreshTokenDomain?> GetByIdAsync(Guid id);
    }
}
