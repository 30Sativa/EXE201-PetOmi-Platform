namespace PetOmiPlatform.Application.Features.Invoice.DTOs.Request
{
    public class CreateInvoiceRequest
    {
        public Guid? AppointmentId { get; set; }
        public Guid? OrderId { get; set; }
        public Guid? ExaminationId { get; set; }
        public string? InvoiceSource { get; set; }
        public decimal TotalAmount { get; set; }
        public decimal DiscountAmount { get; set; } = 0;
        public string? Notes { get; set; }

        public List<InvoiceItemRequest> Items { get; set; } = new();
    }
}
