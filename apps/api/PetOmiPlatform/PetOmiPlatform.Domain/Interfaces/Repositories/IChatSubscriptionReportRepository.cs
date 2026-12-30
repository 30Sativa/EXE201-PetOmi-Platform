using PetOmiPlatform.Domain.Models;

namespace PetOmiPlatform.Domain.Interfaces.Repositories;

/// <summary>Read-only lists for the admin pages and exports.</summary>
public interface IChatSubscriptionReportRepository
{
    Task<List<AdminChatSubscriptionItem>> GetSubscriptionsAsync(int take);
    Task<List<AdminChatSubscriptionPaymentItem>> GetPaymentsAsync(int take);
    Task<List<AdminPremiumPaymentExportItem>> GetPaidPremiumPaymentsAsync(
        DateTime? fromPaidAtUtc,
        DateTime? toPaidAtExclusiveUtc,
        CancellationToken cancellationToken);
}
