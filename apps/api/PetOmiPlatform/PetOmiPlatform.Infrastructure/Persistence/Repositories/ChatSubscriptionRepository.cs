using Microsoft.EntityFrameworkCore;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;
using PetOmiPlatform.Domain.Models;
using PetOmiPlatform.Infrastructure.Mappers;
using PetOmiPlatform.Infrastructure.Persistence.Contexts;

namespace PetOmiPlatform.Infrastructure.Persistence.Repositories;

public class ChatSubscriptionRepository : IChatSubscriptionRepository
{
    private readonly PetOmniDbContext _context;

    public ChatSubscriptionRepository(PetOmniDbContext context)
    {
        _context = context;
    }

    public async Task<ChatSubscriptionDomain?> GetActiveByOwnerAsync(Guid ownerUserId, DateTime utcNow)
    {
        // Gop chung theo user: chi can co 1 subscription Premium dang active la dung cho moi pet.
        var entity = await _context.ChatSubscriptions
            .Where(s =>
                s.ScopeType == ChatSubscriptionScopeType.OwnerPet.ToString() &&
                s.OwnerUserId == ownerUserId &&
                s.Status == ChatSubscriptionStatus.Active.ToString() &&
                s.IsActive &&
                s.ExpiresAt > utcNow)
            .OrderByDescending(s => s.ExpiresAt)
            .FirstOrDefaultAsync();

        return entity?.ToDomain();
    }

    public async Task<ChatSubscriptionDomain?> GetLatestByOwnerAsync(Guid ownerUserId)
    {
        // Gop chung theo user: lay subscription moi nhat (bat ky pet nao) de renew.
        var entity = await _context.ChatSubscriptions
            .Where(s =>
                s.ScopeType == ChatSubscriptionScopeType.OwnerPet.ToString() &&
                s.OwnerUserId == ownerUserId)
            .OrderByDescending(s => s.ExpiresAt)
            .FirstOrDefaultAsync();

        return entity?.ToDomain();
    }

    public async Task<List<OwnerChatSubscriptionItem>> GetItemsByOwnerAsync(Guid ownerUserId, DateTime utcNow)
    {
        return await _context.ChatSubscriptions
            .AsNoTracking()
            .Where(s =>
                s.ScopeType == ChatSubscriptionScopeType.OwnerPet.ToString() &&
                s.OwnerUserId == ownerUserId)
            .OrderByDescending(s => s.ExpiresAt)
            .Select(s => new OwnerChatSubscriptionItem
            {
                SubscriptionId = s.SubscriptionId,
                OwnerUserId = s.OwnerUserId ?? Guid.Empty,
                PetId = s.PetId,
                PetName = s.Pet != null ? s.Pet.Name : null,
                PlanId = s.PlanId,
                PlanCode = s.Plan.Code,
                PlanName = s.Plan.Name,
                Status = s.Status,
                StartsAt = s.StartsAt,
                ExpiresAt = s.ExpiresAt,
                IsUsable = s.IsActive &&
                    s.Status == ChatSubscriptionStatus.Active.ToString() &&
                    s.ExpiresAt > utcNow
            })
            .ToListAsync();
    }

    public async Task<bool> HasAnyTrialAsync(Guid ownerUserId)
    {
        return await _context.ChatSubscriptions
            .AsNoTracking()
            .AnyAsync(s => s.OwnerUserId == ownerUserId && s.IsTrial);
    }

    public async Task AddAsync(ChatSubscriptionDomain subscription)
    {
        await _context.ChatSubscriptions.AddAsync(subscription.ToEntity());
    }

    public async Task<bool> TryAddTrialAsync(
        ChatSubscriptionDomain subscription,
        CancellationToken cancellationToken)
    {
        var entity = subscription.ToEntity();
        await _context.ChatSubscriptions.AddAsync(entity, cancellationToken);

        try
        {
            await _context.SaveChangesAsync(cancellationToken);
            return true;
        }
        catch (DbUpdateException exception) when (exception.IsUniqueConstraintViolation())
        {
            _context.Entry(entity).State = EntityState.Detached;
            return false;
        }
    }

    public async Task UpdateAsync(ChatSubscriptionDomain subscription)
    {
        var entity = await _context.ChatSubscriptions.FindAsync(subscription.Id);
        if (entity == null)
            return;

        var updated = subscription.ToEntity();
        _context.Entry(entity).CurrentValues.SetValues(updated);
    }
}
