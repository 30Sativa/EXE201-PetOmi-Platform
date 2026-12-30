namespace PetOmiPlatform.Domain.Models;

public class OwnerChatSubscriptionItem
{
    public Guid SubscriptionId { get; set; }
    public Guid OwnerUserId { get; set; }
    public Guid? PetId { get; set; }
    public string? PetName { get; set; }
    public Guid PlanId { get; set; }
    public string PlanCode { get; set; } = string.Empty;
    public string PlanName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime StartsAt { get; set; }
    public DateTime ExpiresAt { get; set; }
    public bool IsUsable { get; set; }
}
