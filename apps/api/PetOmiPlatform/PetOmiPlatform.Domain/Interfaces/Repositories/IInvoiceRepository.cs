using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Models;

namespace PetOmiPlatform.Domain.Interfaces.Repositories
{
    public interface IInvoiceRepository
    {
        Task AddAsync(InvoiceDomain invoice);
        Task AddItemsAsync(IEnumerable<InvoiceItemDomain> items);
        Task<InvoiceDomain?> GetByIdAsync(Guid invoiceId);

        /// <summary>
        /// Reads an invoice in order to pay or cancel it. Others who do the same wait until the transaction ends
        /// and then see the result.
        /// </summary>
        Task<InvoiceDomain?> GetByIdForUpdateAsync(Guid invoiceId);

        Task<InvoiceDomain?> GetByInvoiceCodeAsync(string invoiceCode);
        Task<InvoiceDomain?> GetByAppointmentIdAsync(Guid appointmentId);
        Task<InvoiceDomain?> GetByOrderIdAsync(Guid orderId);
        Task<InvoiceDomain?> GetByPaymentReferenceAsync(string paymentReference);
        Task<IEnumerable<InvoiceItemDomain>> GetItemsByInvoiceIdAsync(Guid invoiceId);
        Task<IEnumerable<InvoiceDomain>> GetByClinicIdAsync(Guid clinicId, int page, int pageSize);
        Task<IEnumerable<InvoiceDomain>> GetPendingManualRefundsByClinicIdAsync(Guid clinicId, int page, int pageSize);
        Task<(int UnpaidCount, decimal UnpaidAmount)> GetUnpaidSummaryByClinicIdAsync(Guid clinicId);
        Task<int> CountPendingManualRefundsByClinicIdAsync(Guid clinicId);
        Task<decimal> GetPaidRevenueByClinicAndDateAsync(Guid clinicId, DateOnly date);
        Task<IReadOnlyList<InvoiceRevenueDailySummary>> GetPaidRevenueTrendByClinicAsync(Guid clinicId, DateOnly fromDate, DateOnly toDate);
        Task<InvoiceAgingBucketSummary> GetUnpaidAgingBucketSummaryByClinicIdAsync(Guid clinicId);
        Task<bool> HasActiveInvoiceAsync(Guid appointmentId);
        Task<bool> HasActiveOrderInvoiceAsync(Guid orderId);
        Task UpdateAsync(InvoiceDomain invoice);
    }
}
