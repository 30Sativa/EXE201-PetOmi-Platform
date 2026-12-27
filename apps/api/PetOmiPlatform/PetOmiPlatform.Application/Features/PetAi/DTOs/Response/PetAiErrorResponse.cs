namespace PetOmiPlatform.Application.Features.PetAi.DTOs.Response;

public class PetAiErrorResponse
{
    public string Error { get; set; } = null!;
    public string? Detail { get; set; }
}
