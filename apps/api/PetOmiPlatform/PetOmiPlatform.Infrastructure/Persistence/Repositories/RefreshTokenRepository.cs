using Microsoft.EntityFrameworkCore;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;
using PetOmiPlatform.Infrastructure.Mappers;
using PetOmiPlatform.Infrastructure.Persistence.Contexts;

namespace PetOmiPlatform.Infrastructure.Persistence.Repositories
{
    public class RefreshTokenRepository : IRefreshTokenRepository
    {
        private readonly PetOmniDbContext _context;
        public RefreshTokenRepository(PetOmniDbContext context)
        {
            _context = context;
        }

        public async Task AddAsync(RefreshTokenDomain refreshToken)
        {
            var entity = refreshToken.ToEntity();
            await _context.RefreshTokens.AddAsync(entity);
        }

        public async Task<List<RefreshTokenDomain>> GetActiveTokensByUserIdAsync(Guid userId)
        {
            var entities = await _context.RefreshTokens.Where(rt => rt.UserId == userId && !rt.IsRevoked && rt.ExpiresAt > DateTime.UtcNow).ToListAsync();
            return entities.Select(e => e.ToDomain()).ToList();
        }

        public async Task<RefreshTokenDomain?> GetByIdAsync(Guid id)
        {
            var entity = await _context.RefreshTokens.FindAsync(id);
            return entity?.ToDomain();
        }

        public async Task<RefreshTokenDomain?> GetByTokenHashAsync(string tokenHash)
        {
            var entity = await _context.RefreshTokens.FirstOrDefaultAsync(rt => rt.TokenHash == tokenHash);
            return entity?.ToDomain();
        }

        public async Task UpdateAsync(RefreshTokenDomain refreshToken)
        {
            var entity = await _context.RefreshTokens.FindAsync(refreshToken.Id);
            if (entity == null) return;

            var updated = refreshToken.ToEntity();
            _context.Entry(entity).CurrentValues.SetValues(updated);
            entity.ReplacedByToken = refreshToken.ReplacedByTokenId;
        }
    }
}
