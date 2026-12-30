namespace PetOmiPlatform.Application.Features.Invoice.DTOs.Response
{
    public class InvoiceItemResponse
    {
        public Guid Id { get; set; }
        public string ItemType { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice { get; set; }
        public Guid? ServiceId { get; set; }
        public Guid? InventoryItemId { get; set; }
        public Guid? OrderItemId { get; set; }
        public Guid? PrescriptionId { get; set; }
    }
}
