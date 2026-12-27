namespace PetOmiPlatform.Application.Features.Invoice.DTOs.Request
{
    public class InvoiceItemRequest
    {
        public string ItemType { get; set; } = "Service";
        public string Description { get; set; } = string.Empty;
        public int Quantity { get; set; } = 1;
        public decimal UnitPrice { get; set; }
        public Guid? ServiceId { get; set; }
        public Guid? InventoryItemId { get; set; }
        public Guid? OrderItemId { get; set; }
        public Guid? PrescriptionId { get; set; }
    }
}
