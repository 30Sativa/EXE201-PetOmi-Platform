using Microsoft.EntityFrameworkCore;
using PetOmiPlatform.Domain.Interfaces.Repositories;
using PetOmiPlatform.Domain.Models;
using PetOmiPlatform.Infrastructure.Persistence.Contexts;

namespace PetOmiPlatform.Infrastructure.Persistence.Repositories;

public class ChatSubscriptionReportRepository : IChatSubscriptionReportRepository
{
    private readonly PetOmniDbContext _context;

    public ChatSubscriptionReportRepository(PetOmniDbContext context)
    {
        _context = context;
    }

    public async Task<List<AdminChatSubscriptionItem>> GetSubscriptionsAsync(int take)
    {
        take = Math.Clamp(take, 1, 200);

        return await _context.ChatSubscriptions
            .AsNoTracking()
            .OrderByDescending(s => s.CreatedAt)
            .Take(take)
            .Select(s => new AdminChatSubscriptionItem
            {
                SubscriptionId = s.SubscriptionId,
                ScopeType = s.ScopeType,
                OwnerUserId = s.OwnerUserId,
                OwnerName = s.OwnerUser != null && s.OwnerUser.UserProfile != null ? s.OwnerUser.UserProfile.FullName : null,
                OwnerEmail = s.OwnerUser != null ? s.OwnerUser.Email : null,
                PetId = s.PetId,
                PetName = s.Pet != null ? s.Pet.Name : null,
                ClinicId = s.ClinicId,
                ClinicName = s.Clinic != null ? s.Clinic.ClinicName : null,
                PlanCode = s.Plan.Code,
                PlanName = s.Plan.Name,
                Status = s.Status,
                StartsAt = s.StartsAt,
                ExpiresAt = s.ExpiresAt,
                IsActive = s.IsActive,
                CreatedAt = s.CreatedAt
            })
            .ToListAsync();
    }

    public async Task<List<AdminChatSubscriptionPaymentItem>> GetPaymentsAsync(int take)
    {
        take = Math.Clamp(take, 1, 200);

        return await _context.ChatSubscriptionPayments
            .AsNoTracking()
            .OrderByDescending(p => p.CreatedAt)
            .Take(take)
            .Select(p => new AdminChatSubscriptionPaymentItem
            {
                PaymentId = p.PaymentId,
                OwnerUserId = p.OwnerUserId,
                OwnerName = p.OwnerUser.UserProfile != null ? p.OwnerUser.UserProfile.FullName : null,
                OwnerEmail = p.OwnerUser.Email,
                PetId = p.PetId,
                PetName = p.Pet != null ? p.Pet.Name : null,
                PlanCode = p.Plan.Code,
                PlanName = p.Plan.Name,
                Status = p.Status,
                Amount = p.Amount,
                OriginalAmount = p.OriginalAmount > 0 ? p.OriginalAmount : p.Amount + p.DiscountAmount,
                DiscountAmount = p.DiscountAmount,
                VoucherCode = p.VoucherCode,
                Currency = p.Currency,
                Provider = p.Provider,
                PaymentReference = p.PaymentReference,
                ProviderTransactionId = p.ProviderTransactionId,
                PaidAt = p.PaidAt,
                ExpiresAt = p.ExpiresAt,
                CreatedAt = p.CreatedAt
            })
            .ToListAsync();
    }

    public async Task<List<AdminPremiumPaymentExportItem>> GetPaidPremiumPaymentsAsync(
        DateTime? fromPaidAtUtc,
        DateTime? toPaidAtExclusiveUtc,
        CancellationToken cancellationToken)
    {
        var query = _context.ChatSubscriptionPayments
            .AsNoTracking()
            .Where(payment =>
                payment.Status == "Paid" &&
                payment.Plan.Code == "premium" &&
                payment.PaidAt.HasValue);

        if (fromPaidAtUtc.HasValue)
            query = query.Where(payment => payment.PaidAt >= fromPaidAtUtc.Value);

        if (toPaidAtExclusiveUtc.HasValue)
            query = query.Where(payment => payment.PaidAt < toPaidAtExclusiveUtc.Value);

        return await query
            .OrderByDescending(payment => payment.PaidAt)
            .ThenByDescending(payment => payment.CreatedAt)
            .Select(payment => new AdminPremiumPaymentExportItem
            {
                OwnerUserId = payment.OwnerUserId,
                OwnerName = payment.OwnerUser.UserProfile != null
                    ? payment.OwnerUser.UserProfile.FullName
                    : null,
                OwnerEmail = payment.OwnerUser.Email,
                PlanName = payment.Plan.Name,
                OriginalAmount = payment.OriginalAmount > 0
                    ? payment.OriginalAmount
                    : payment.Amount + payment.DiscountAmount,
                DiscountAmount = payment.DiscountAmount,
                Amount = payment.Amount,
                Currency = payment.Currency,
                VoucherCode = payment.VoucherCode,
                Provider = payment.Provider,
                PaymentReference = payment.PaymentReference,
                ProviderTransactionId = payment.ProviderTransactionId,
                PaidAt = payment.PaidAt!.Value,
                CurrentSubscriptionExpiresAt = payment.Subscription != null
                    ? payment.Subscription.ExpiresAt
                    : null
            })
            .ToListAsync(cancellationToken);
    }
}
