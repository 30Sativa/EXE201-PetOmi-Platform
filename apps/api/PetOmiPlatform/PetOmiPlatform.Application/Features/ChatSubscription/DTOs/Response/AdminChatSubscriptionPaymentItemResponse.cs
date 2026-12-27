namespace PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

public class AdminChatSubscriptionPaymentItemResponse
{
    public Guid PaymentId { get; set; }
    public Guid OwnerUserId { get; set; }
    public string? OwnerName { get; set; }
    public string OwnerEmail { get; set; } = string.Empty;
    public Guid? PetId { get; set; }
    public string? PetName { get; set; }
    public string PlanCode { get; set; } = string.Empty;
    public string PlanName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public decimal OriginalAmount { get; set; }
    public decimal DiscountAmount { get; set; }
    public string? VoucherCode { get; set; }
    public string Currency { get; set; } = string.Empty;
    public string Provider { get; set; } = string.Empty;
    public string PaymentReference { get; set; } = string.Empty;
    public string? ProviderTransactionId { get; set; }
    public DateTime? PaidAt { get; set; }
    public DateTime ExpiresAt { get; set; }
    public DateTime CreatedAt { get; set; }
}
