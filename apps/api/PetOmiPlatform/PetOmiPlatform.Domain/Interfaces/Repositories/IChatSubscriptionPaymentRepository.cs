using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Domain.Interfaces.Repositories;

/// <summary>
/// Payments for Premium. The Try* and Expire* methods change the database at once, in one atomic
/// statement, so that two requests can never settle or close the same payment.
/// </summary>
public interface IChatSubscriptionPaymentRepository
{
    Task<ChatSubscriptionPaymentDomain?> GetByIdAsync(Guid paymentId);
    Task<ChatSubscriptionPaymentDomain?> GetByReferenceAsync(string paymentReference);
    /// <summary>The payment whose QR code is still waiting for a transfer.</summary>
    Task<ChatSubscriptionPaymentDomain?> GetOpenByOwnerAsync(Guid ownerUserId, DateTime utcNow);
    Task<bool> ReferenceExistsAsync(string paymentReference);
    Task<bool> ProviderTransactionExistsAsync(PaymentProvider provider, string providerTransactionId);
    Task<bool> ExistsForVoucherAsync(Guid voucherId);
    Task<int> CountPaidByOwnerAsync(Guid ownerUserId);
    /// <summary>Reserves the payment for the caller that is about to activate Premium.</summary>
    Task<bool> TryClaimAsync(Guid paymentId, DateTime utcNow);
    /// <summary>Cancels the payment and releases its voucher.</summary>
    Task<bool> TryCancelOpenAsync(Guid paymentId, DateTime utcNow);
    /// <summary>Expires the payment if it is due and releases its voucher.</summary>
    Task<bool> TryExpireAsync(Guid paymentId, DateTime utcNow);
    Task<int> ExpirePendingForOwnerAsync(Guid ownerUserId, DateTime utcNow);
    Task<int> ExpirePendingAsync(DateTime utcNow);
    Task AddAsync(ChatSubscriptionPaymentDomain payment);
    /// <summary>Saves at once; false when the owner already has an open payment.</summary>
    Task<bool> TryAddOpenAsync(ChatSubscriptionPaymentDomain payment, CancellationToken cancellationToken);
    Task UpdateAsync(ChatSubscriptionPaymentDomain payment);
}
