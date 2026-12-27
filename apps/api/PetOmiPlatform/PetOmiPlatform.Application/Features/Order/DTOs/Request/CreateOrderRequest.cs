namespace PetOmiPlatform.Application.Features.Order.DTOs.Request
{
    public class CreateOrderRequest
    {
        public Guid ClinicId { get; set; }
        public Guid? CustomerUserId { get; set; }
        public Guid? PetId { get; set; }
        public Guid? AppointmentId { get; set; }
        public string OrderType { get; set; } = "Retail";
        public string? Notes { get; set; }
        public bool ConfirmImmediately { get; set; } = true;
        public List<CreateOrderItemRequest> Items { get; set; } = new();
    }
}
