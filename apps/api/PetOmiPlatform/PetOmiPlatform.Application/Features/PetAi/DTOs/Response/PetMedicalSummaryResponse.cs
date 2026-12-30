namespace PetOmiPlatform.Application.Features.PetAi.DTOs.Response;

public class PetMedicalSummaryResponse
{
    public Guid PetId { get; set; }
    public PetHealthProfileDto? HealthProfile { get; set; }
    public List<PetWeightLogDto> RecentWeightLogs { get; set; } = new();
    public List<PetVaccinationDto> Vaccinations { get; set; } = new();
    public List<PetMedicalRecordDto> MedicalRecords { get; set; } = new();
}
