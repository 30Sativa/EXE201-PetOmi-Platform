namespace PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Request;

public class CreateChatSubscriptionPaymentRequest
{
    public string PlanCode { get; set; } = "premium";
    public Guid? PetId { get; set; }
    public string? VoucherCode { get; set; }
}
