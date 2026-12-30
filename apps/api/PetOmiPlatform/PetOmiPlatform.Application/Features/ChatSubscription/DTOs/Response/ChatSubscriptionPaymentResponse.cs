namespace PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

public class ChatSubscriptionPaymentResponse
{
    public Guid PaymentId { get; set; }
    public Guid? PetId { get; set; }
    public string? PetName { get; set; }
    public string PlanCode { get; set; } = string.Empty;
    public string PlanName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    // Gia goc truoc khi giam (de FE hien gia gach ngang). = Amount neu khong giam.
    public decimal OriginalAmount { get; set; }
    // Phan tram giam da ap dung (0 neu khong co uu dai).
    public int DiscountPercent { get; set; }
    public decimal DiscountAmount { get; set; }
    public string? VoucherCode { get; set; }
    public string? DiscountLabel { get; set; }
    public string Currency { get; set; } = "VND";
    public string Provider { get; set; } = string.Empty;
    public string PaymentReference { get; set; } = string.Empty;
    public string QrCodeUrl { get; set; } = string.Empty;
    public string BankAccountNo { get; set; } = string.Empty;
    public string BankCode { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
    public DateTime? PaidAt { get; set; }
    public Guid? SubscriptionId { get; set; }
}
