namespace PetOmiPlatform.Application.Features.PetAi.DTOs.Response;

public class PetVaccinationDto
{
    public Guid MedicalRecordId { get; set; }
    public string? Title { get; set; }
    public string? RecordType { get; set; }
    public string? ClinicName { get; set; }
    public string? VetName { get; set; }
    public string? MedicationName { get; set; }
    public string? Dosage { get; set; }
    public DateOnly? RecordDate { get; set; }
    public DateTime? CreatedAt { get; set; }
}
