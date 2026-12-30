namespace PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

public class AdminChatSubscriptionItemResponse
{
    public Guid SubscriptionId { get; set; }
    public string ScopeType { get; set; } = string.Empty;
    public Guid? OwnerUserId { get; set; }
    public string? OwnerName { get; set; }
    public string? OwnerEmail { get; set; }
    public Guid? PetId { get; set; }
    public string? PetName { get; set; }
    public Guid? ClinicId { get; set; }
    public string? ClinicName { get; set; }
    public string PlanCode { get; set; } = string.Empty;
    public string PlanName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime StartsAt { get; set; }
    public DateTime ExpiresAt { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}
