using Microsoft.EntityFrameworkCore;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;
using PetOmiPlatform.Infrastructure.Mappers;
using PetOmiPlatform.Infrastructure.Persistence.Contexts;

namespace PetOmiPlatform.Infrastructure.Persistence.Repositories;

public class ChatSubscriptionPlanRepository : IChatSubscriptionPlanRepository
{
    private readonly PetOmniDbContext _context;

    public ChatSubscriptionPlanRepository(PetOmniDbContext context)
    {
        _context = context;
    }

    public async Task<List<ChatSubscriptionPlanDomain>> GetActiveAsync()
    {
        var entities = await _context.ChatSubscriptionPlans
            .AsNoTracking()
            .Where(p => p.IsActive)
            .OrderBy(p => p.SortOrder)
            .ThenBy(p => p.PriceMonthly)
            .ToListAsync();

        return entities.Select(e => e.ToDomain()).ToList();
    }

    public async Task<ChatSubscriptionPlanDomain?> GetByCodeAsync(string code)
    {
        if (string.IsNullOrWhiteSpace(code))
            return null;

        var normalized = code.Trim().ToLowerInvariant();
        var entity = await _context.ChatSubscriptionPlans
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.Code == normalized && p.IsActive);

        return entity?.ToDomain();
    }

    public async Task<ChatSubscriptionPlanDomain?> GetByIdAsync(Guid planId)
    {
        var entity = await _context.ChatSubscriptionPlans
            .AsNoTracking()
            .FirstOrDefaultAsync(p => p.PlanId == planId);

        return entity?.ToDomain();
    }
}
