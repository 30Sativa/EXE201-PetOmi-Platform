using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;
using PetOmiPlatform.Infrastructure.Mappers;
using PetOmiPlatform.Infrastructure.Persistence.Contexts;

namespace PetOmiPlatform.Infrastructure.Persistence.Repositories
{
    public class PetHealthShareAccessLogRepository : IPetHealthShareAccessLogRepository
    {
        private readonly PetOmniDbContext _context;

        public PetHealthShareAccessLogRepository(PetOmniDbContext context)
        {
            _context = context;
        }

        public async Task AddAsync(PetHealthShareAccessLogDomain accessLog)
        {
            await _context.PetHealthShareAccessLogs.AddAsync(accessLog.ToEntity());
        }
    }
}
