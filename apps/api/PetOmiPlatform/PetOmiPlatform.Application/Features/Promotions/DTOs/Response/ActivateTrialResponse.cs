namespace PetOmiPlatform.Application.Features.Promotions.DTOs.Response;

public class ActivateTrialResponse
{
    public Guid SubscriptionId { get; set; }
    public System.DateTime ExpiresAt { get; set; }
    public int TrialDays { get; set; }
}
