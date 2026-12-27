namespace PetOmiPlatform.Application.Features.PetAi.DTOs.Response;

public class PetWeightLogDto
{
    public Guid WeightLogId { get; set; }
    public decimal WeightKg { get; set; }
    public DateTime? MeasuredAt { get; set; }
    public string? Note { get; set; }
    public string? Source { get; set; }
    public DateTime CreatedAt { get; set; }
}
