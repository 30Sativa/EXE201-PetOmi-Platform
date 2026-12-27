using Microsoft.EntityFrameworkCore;
using PetOmiPlatform.Domain.Interfaces.Repositories;
using PetOmiPlatform.Infrastructure.Persistence.Contexts;
using PetOmiPlatform.Infrastructure.Persistence.Entities;

namespace PetOmiPlatform.Infrastructure.Persistence.Repositories
{
    public class UserRoleRepository : IUserRoleRepository
    {
        private readonly PetOmniDbContext _context;

        public UserRoleRepository(PetOmniDbContext context)
        {
            _context = context;
        }


        public async Task AddAsync(Guid userId, Guid roleId)
        {
            var userRole = new UserRole
            {
                UserId = userId,
                RoleId = roleId
            };

            await _context.UserRoles.AddAsync(userRole);
        }

        public async Task<List<string>> GetRolesByUserIdAsync(Guid userId)
        {
            return await _context.UserRoles
                .Where(ur => ur.UserId == userId)
                .Include(ur => ur.Role)
                .Select(ur => ur.Role!.RoleName)
                .ToListAsync();
        }

        public async Task<Dictionary<Guid, List<string>>> GetRolesByUserIdsAsync(IReadOnlyCollection<Guid> userIds)
        {
            var userRoles = await _context.UserRoles
                .Where(ur => userIds.Contains(ur.UserId))
                .OrderBy(ur => ur.RoleId)
                .Select(ur => new { ur.UserId, ur.Role!.RoleName })
                .ToListAsync();

            return userRoles
                .GroupBy(ur => ur.UserId)
                .ToDictionary(group => group.Key, group => group.Select(ur => ur.RoleName).ToList());
        }

        private async Task<bool> HasRoleAsync(Guid userId, Guid roleId)
        {
            return await _context.UserRoles
                .AnyAsync(ur => ur.UserId == userId && ur.RoleId == roleId);
        }

        public async Task AddIfNotExistsAsync(Guid userId, Guid roleId)
        {
            if (!await HasRoleAsync(userId, roleId))
                await AddAsync(userId, roleId);
        }

        public async Task RemoveRoleAsync(Guid userId, Guid roleId)
        {
            var userRole = await _context.UserRoles
                .FirstOrDefaultAsync(ur => ur.UserId == userId && ur.RoleId == roleId);

            if (userRole != null)
                _context.UserRoles.Remove(userRole);
        }
    }
}
