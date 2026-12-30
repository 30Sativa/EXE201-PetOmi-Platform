using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;
using PetOmiPlatform.Infrastructure.Mappers;
using PetOmiPlatform.Infrastructure.Persistence.Contexts;
using PetOmiPlatform.Infrastructure.Persistence.Entities;

namespace PetOmiPlatform.Infrastructure.Persistence.Repositories;

public class ChatSubscriptionPaymentRepository : IChatSubscriptionPaymentRepository
{
    private readonly PetOmniDbContext _context;

    public ChatSubscriptionPaymentRepository(PetOmniDbContext context)
    {
        _context = context;
    }

    public async Task<ChatSubscriptionPaymentDomain?> GetByIdAsync(Guid paymentId)
    {
        var entity = await _context.ChatSubscriptionPayments
            .FirstOrDefaultAsync(p => p.PaymentId == paymentId);

        return entity?.ToDomain();
    }

    public async Task<ChatSubscriptionPaymentDomain?> GetByReferenceAsync(string paymentReference)
    {
        if (string.IsNullOrWhiteSpace(paymentReference))
            return null;

        var normalized = paymentReference.Trim().ToUpperInvariant();
        var entity = await _context.ChatSubscriptionPayments
            .FirstOrDefaultAsync(p => p.PaymentReference == normalized);

        return entity?.ToDomain();
    }

    public async Task<ChatSubscriptionPaymentDomain?> GetOpenByOwnerAsync(
        Guid ownerUserId,
        DateTime utcNow)
    {
        var entity = await _context.ChatSubscriptionPayments
            .AsNoTracking()
            .Where(p =>
                p.OwnerUserId == ownerUserId &&
                p.Status == ChatSubscriptionPaymentStatus.Pending.ToString() &&
                p.IsOpen &&
                p.ExpiresAt > utcNow)
            .OrderByDescending(p => p.CreatedAt)
            .FirstOrDefaultAsync();

        return entity?.ToDomain();
    }

    public async Task<bool> ReferenceExistsAsync(string paymentReference)
    {
        if (string.IsNullOrWhiteSpace(paymentReference))
            return false;

        var normalized = paymentReference.Trim().ToUpperInvariant();
        return await _context.ChatSubscriptionPayments
            .AsNoTracking()
            .AnyAsync(p => p.PaymentReference == normalized);
    }

    public async Task<bool> ProviderTransactionExistsAsync(PaymentProvider provider, string providerTransactionId)
    {
        if (string.IsNullOrWhiteSpace(providerTransactionId))
            return false;

        var providerText = provider.ToString();
        var normalized = providerTransactionId.Trim();
        return await _context.ChatSubscriptionPayments
            .AsNoTracking()
            .AnyAsync(p => p.Provider == providerText && p.ProviderTransactionId == normalized);
    }

    public async Task<bool> TryClaimAsync(Guid paymentId, DateTime utcNow)
    {
        var affectedRows = await _context.Database.ExecuteSqlInterpolatedAsync($"""
            UPDATE dbo.ChatSubscriptionPayments
            SET IsOpen = 0,
                UpdatedAt = {utcNow}
            WHERE PaymentID = {paymentId}
              AND Status = {ChatSubscriptionPaymentStatus.Pending.ToString()}
              AND IsOpen = 1
              AND ExpiresAt > {utcNow};
            """);

        return affectedRows == 1;
    }

    public Task<bool> TryCancelOpenAsync(Guid paymentId, DateTime utcNow)
    {
        return CloseOpenAsync(paymentId, ChatSubscriptionPaymentStatus.Cancelled, onlyWhenDue: false, utcNow);
    }

    public Task<bool> TryExpireAsync(Guid paymentId, DateTime utcNow)
    {
        return CloseOpenAsync(paymentId, ChatSubscriptionPaymentStatus.Expired, onlyWhenDue: true, utcNow);
    }

    public Task<int> ExpirePendingForOwnerAsync(Guid ownerUserId, DateTime utcNow)
    {
        return ExpirePendingAsync(
            _context.ChatSubscriptionPayments.Where(p => p.OwnerUserId == ownerUserId),
            utcNow);
    }

    public Task<int> ExpirePendingAsync(DateTime utcNow)
    {
        return ExpirePendingAsync(_context.ChatSubscriptionPayments, utcNow);
    }

    public async Task<int> CountPaidByOwnerAsync(Guid ownerUserId)
    {
        return await _context.ChatSubscriptionPayments
            .AsNoTracking()
            .CountAsync(p => p.OwnerUserId == ownerUserId && p.Status == "Paid");
    }

    public async Task<bool> ExistsForVoucherAsync(Guid voucherId)
    {
        return await _context.ChatSubscriptionPayments
            .AsNoTracking()
            .AnyAsync(payment => payment.VoucherId == voucherId);
    }

    public async Task AddAsync(ChatSubscriptionPaymentDomain payment)
    {
        await _context.ChatSubscriptionPayments.AddAsync(payment.ToEntity());
    }

    public async Task<bool> TryAddOpenAsync(
        ChatSubscriptionPaymentDomain payment,
        CancellationToken cancellationToken)
    {
        var entity = payment.ToEntity();
        await _context.ChatSubscriptionPayments.AddAsync(entity, cancellationToken);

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

    public async Task UpdateAsync(ChatSubscriptionPaymentDomain payment)
    {
        var entity = await _context.ChatSubscriptionPayments.FindAsync(payment.Id);
        if (entity == null)
            return;

        var updated = payment.ToEntity();
        _context.Entry(entity).CurrentValues.SetValues(updated);
    }

    private async Task<bool> CloseOpenAsync(
        Guid paymentId,
        ChatSubscriptionPaymentStatus closedStatus,
        bool onlyWhenDue,
        DateTime utcNow)
    {
        var connection = _context.Database.GetDbConnection();
        var shouldCloseConnection = connection.State == System.Data.ConnectionState.Closed;

        if (shouldCloseConnection)
            await _context.Database.OpenConnectionAsync();

        try
        {
            using var command = connection.CreateCommand();
            command.Transaction = _context.Database.CurrentTransaction?.GetDbTransaction();
            command.CommandText = """
                DECLARE @ClosedPayment TABLE
                (
                    PaymentID UNIQUEIDENTIFIER NOT NULL,
                    VoucherID UNIQUEIDENTIFIER NULL
                );

                UPDATE dbo.ChatSubscriptionPayments
                SET Status = @closedStatus,
                    IsOpen = 0,
                    HasVoucherReservation = 0,
                    UpdatedAt = @utcNow
                OUTPUT INSERTED.PaymentID,
                    CASE
                        WHEN DELETED.HasVoucherReservation = CAST(1 AS bit) THEN DELETED.VoucherID
                        ELSE NULL
                    END
                INTO @ClosedPayment (PaymentID, VoucherID)
                WHERE PaymentID = @paymentId
                  AND Status = @pendingStatus
                  AND IsOpen = 1
                  AND (@onlyWhenDue = 0 OR ExpiresAt <= @utcNow);

                UPDATE voucher
                SET ReservedCount = CASE WHEN voucher.ReservedCount > 0 THEN voucher.ReservedCount - 1 ELSE 0 END,
                    UpdatedAt = @utcNow
                FROM dbo.ChatSubscriptionVouchers voucher
                INNER JOIN @ClosedPayment closedPayment ON closedPayment.VoucherID = voucher.VoucherID;

                SELECT COUNT_BIG(1) FROM @ClosedPayment;
                """;
            command.Parameters.Add(new SqlParameter("@paymentId", paymentId));
            command.Parameters.Add(new SqlParameter("@utcNow", utcNow));
            command.Parameters.Add(new SqlParameter("@closedStatus", closedStatus.ToString()));
            command.Parameters.Add(new SqlParameter("@pendingStatus", ChatSubscriptionPaymentStatus.Pending.ToString()));
            command.Parameters.Add(new SqlParameter("@onlyWhenDue", onlyWhenDue));

            var result = await command.ExecuteScalarAsync();
            return Convert.ToInt64(result) > 0;
        }
        finally
        {
            if (shouldCloseConnection)
                await _context.Database.CloseConnectionAsync();
        }
    }

    private async Task<int> ExpirePendingAsync(
        IQueryable<ChatSubscriptionPayment> query,
        DateTime utcNow)
    {
        var paymentIds = await query
            .AsNoTracking()
            .Where(p =>
                p.Status == ChatSubscriptionPaymentStatus.Pending.ToString() &&
                p.IsOpen &&
                p.ExpiresAt <= utcNow)
            .Select(p => p.PaymentId)
            .ToListAsync();

        if (paymentIds.Count == 0)
            return 0;

        var expiredCount = 0;
        foreach (var paymentId in paymentIds)
        {
            if (await TryExpireAsync(paymentId, utcNow))
                expiredCount++;
        }

        return expiredCount;
    }
}
