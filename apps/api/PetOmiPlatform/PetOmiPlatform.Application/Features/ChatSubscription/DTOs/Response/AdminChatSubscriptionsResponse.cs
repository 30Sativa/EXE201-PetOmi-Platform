namespace PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

public class AdminChatSubscriptionsResponse
{
    public List<ChatSubscriptionPlanResponse> Plans { get; set; } = new();
    public List<AdminChatSubscriptionItemResponse> Subscriptions { get; set; } = new();
    public List<AdminChatSubscriptionPaymentItemResponse> Payments { get; set; } = new();
    public List<ChatSubscriptionVoucherResponse> Vouchers { get; set; } = new();
}
