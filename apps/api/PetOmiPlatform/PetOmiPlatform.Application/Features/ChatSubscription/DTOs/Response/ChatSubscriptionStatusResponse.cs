namespace PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

public class ChatSubscriptionStatusResponse
{
    public string CurrentPlanCode { get; set; } = string.Empty;
    public string CurrentPlanName { get; set; } = string.Empty;
    public Guid? SelectedPetId { get; set; }
    public Guid? SubscriptionId { get; set; }
    public bool IsPremium { get; set; }
    public DateTime? SubscriptionExpiresAt { get; set; }
    public bool CanSend { get; set; }
    public string? BlockReason { get; set; }
    public ChatSubscriptionUsageResponse Usage { get; set; } = new();
    public ChatSubscriptionCapabilitiesResponse Capabilities { get; set; } = new();
    public List<ChatSubscriptionPlanResponse> Plans { get; set; } = new();
    public List<OwnerPetChatSubscriptionResponse> OwnerPetSubscriptions { get; set; } = new();
}
