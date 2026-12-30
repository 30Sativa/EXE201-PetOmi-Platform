namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public class AiIntentStatItem
{
    public string Intent { get; set; } = string.Empty;
    public int Count { get; set; }
    public int RagCount { get; set; }
}
