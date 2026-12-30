using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Domain.Interfaces.Repositories;

/// <summary>
/// Discount vouchers for Premium. A voucher is reserved while its payment is open, then either
/// completed or released. Reservations change the database at once.
/// </summary>
public interface IChatSubscriptionVoucherRepository
{
    Task<List<ChatSubscriptionVoucherDomain>> GetLatestAsync(int take);
    Task<ChatSubscriptionVoucherDomain?> GetByIdAsync(Guid voucherId);
    Task<ChatSubscriptionVoucherDomain?> GetByCodeAsync(string code);
    Task<bool> CodeExistsAsync(string code, Guid? exceptVoucherId = null);
    Task<bool> TryReserveAsync(Guid voucherId, DateTime utcNow);
    Task CompleteReservationAsync(Guid voucherId, bool hadReservation, DateTime utcNow);
    Task ReleaseReservationAsync(Guid voucherId, DateTime utcNow);
    Task AddAsync(ChatSubscriptionVoucherDomain voucher);
    Task UpdateAsync(ChatSubscriptionVoucherDomain voucher);
    Task DeleteAsync(Guid voucherId);
}
