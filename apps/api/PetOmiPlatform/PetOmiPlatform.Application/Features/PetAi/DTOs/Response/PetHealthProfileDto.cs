namespace PetOmiPlatform.Application.Features.PetAi.DTOs.Response;

public class PetHealthProfileDto
{
    public Guid PetHealthProfileId { get; set; }
    public decimal? CurrentWeightKg { get; set; }
    public string? IsNeutered { get; set; }
    public string? Allergies { get; set; }
    public string? ChronicConditions { get; set; }
    public string? MicrochipNumber { get; set; }
    public string? Color { get; set; }
    public DateTime UpdatedAt { get; set; }
}
