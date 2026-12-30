namespace PetOmiPlatform.Application.Features.Order.DTOs.Response
{
    public class OrderItemResponse
    {
        public Guid OrderItemId { get; set; }
        public Guid InventoryItemId { get; set; }
        public string Description { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice { get; set; }
        public string SourceType { get; set; } = string.Empty;
        public Guid? PrescriptionId { get; set; }
    }
}
