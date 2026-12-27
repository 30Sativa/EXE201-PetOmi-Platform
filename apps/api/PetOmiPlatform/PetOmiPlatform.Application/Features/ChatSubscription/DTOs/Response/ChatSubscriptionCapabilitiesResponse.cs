namespace PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

public class ChatSubscriptionCapabilitiesResponse
{
    public int PriorityLevel { get; set; }
    public bool DeepRagEnabled { get; set; }
    public bool ImageUploadEnabled { get; set; }
    public int MaxImageUploadsPerMonth { get; set; }
}
