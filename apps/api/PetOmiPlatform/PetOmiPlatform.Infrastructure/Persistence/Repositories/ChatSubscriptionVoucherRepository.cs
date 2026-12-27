using Microsoft.EntityFrameworkCore;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;
using PetOmiPlatform.Infrastructure.Mappers;
using PetOmiPlatform.Infrastructure.Persistence.Contexts;

namespace PetOmiPlatform.Infrastructure.Persistence.Repositories;

public class ChatSubscriptionVoucherRepository : IChatSubscriptionVoucherRepository
{
    private readonly PetOmniDbContext _context;

    public ChatSubscriptionVoucherRepository(PetOmniDbContext context)
    {
        _context = context;
    }

    public async Task<List<ChatSubscriptionVoucherDomain>> GetLatestAsync(int take)
    {
        take = Math.Clamp(take, 1, 200);

        var entities = await _context.ChatSubscriptionVouchers
            .AsNoTracking()
            .OrderByDescending(v => v.CreatedAt)
            .Take(take)
            .ToListAsync();

        return entities.Select(v => v.ToDomain()).ToList();
    }

    public async Task<ChatSubscriptionVoucherDomain?> GetByIdAsync(Guid voucherId)
    {
        var entity = await _context.ChatSubscriptionVouchers
            .FirstOrDefaultAsync(v => v.VoucherId == voucherId);

        return entity?.ToDomain();
    }

    public async Task<ChatSubscriptionVoucherDomain?> GetByCodeAsync(string code)
    {
        if (string.IsNullOrWhiteSpace(code))
            return null;

        var normalized = ChatSubscriptionVoucherDomain.NormalizeCode(code);
        var entity = await _context.ChatSubscriptionVouchers
            .FirstOrDefaultAsync(v => v.Code == normalized);

        return entity?.ToDomain();
    }

    public async Task<bool> CodeExistsAsync(string code, Guid? exceptVoucherId = null)
    {
        if (string.IsNullOrWhiteSpace(code))
            return false;

        var normalized = ChatSubscriptionVoucherDomain.NormalizeCode(code);
        return await _context.ChatSubscriptionVouchers
            .AsNoTracking()
            .AnyAsync(v => v.Code == normalized && (!exceptVoucherId.HasValue || v.VoucherId != exceptVoucherId.Value));
    }

    public async Task<bool> TryReserveAsync(Guid voucherId, DateTime utcNow)
    {
        var affectedRows = await _context.Database.ExecuteSqlInterpolatedAsync($"""
            UPDATE dbo.ChatSubscriptionVouchers
            SET ReservedCount = ReservedCount + 1,
                UpdatedAt = {utcNow}
            WHERE VoucherID = {voucherId}
              AND IsActive = 1
              AND (StartsAt IS NULL OR StartsAt <= {utcNow})
              AND (ExpiresAt IS NULL OR ExpiresAt > {utcNow})
              AND (UsageLimit IS NULL OR UsedCount + ReservedCount < UsageLimit);
            """);

        return affectedRows == 1;
    }

    public async Task CompleteReservationAsync(
        Guid voucherId,
        bool hadReservation,
        DateTime utcNow)
    {
        await _context.Database.ExecuteSqlInterpolatedAsync($"""
            UPDATE dbo.ChatSubscriptionVouchers
            SET UsedCount = UsedCount + 1,
                ReservedCount = CASE
                    WHEN {hadReservation} = CAST(1 AS bit) AND ReservedCount > 0 THEN ReservedCount - 1
                    ELSE ReservedCount
                END,
                UpdatedAt = {utcNow}
            WHERE VoucherID = {voucherId};
            """);
    }

    public async Task ReleaseReservationAsync(Guid voucherId, DateTime utcNow)
    {
        await _context.Database.ExecuteSqlInterpolatedAsync($"""
            UPDATE dbo.ChatSubscriptionVouchers
            SET ReservedCount = CASE WHEN ReservedCount > 0 THEN ReservedCount - 1 ELSE 0 END,
                UpdatedAt = {utcNow}
            WHERE VoucherID = {voucherId};
            """);
    }

    public async Task AddAsync(ChatSubscriptionVoucherDomain voucher)
    {
        await _context.ChatSubscriptionVouchers.AddAsync(voucher.ToEntity());
    }

    public async Task UpdateAsync(ChatSubscriptionVoucherDomain voucher)
    {
        var entity = await _context.ChatSubscriptionVouchers.FindAsync(voucher.Id);
        if (entity == null)
            return;

        var updated = voucher.ToEntity();
        _context.Entry(entity).CurrentValues.SetValues(updated);
    }

    public async Task DeleteAsync(Guid voucherId)
    {
        var entity = await _context.ChatSubscriptionVouchers.FindAsync(voucherId);
        if (entity != null)
            _context.ChatSubscriptionVouchers.Remove(entity);
    }
}
