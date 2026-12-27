namespace PetOmiPlatform.Application.Features.PetHealthShare.DTOs.Response
{
    public class PetHealthOverviewProfileResponse
    {
        public decimal? CurrentWeightKg { get; set; }
        public string? Color { get; set; }
        public string? IsNeutered { get; set; }
        public string? Allergies { get; set; }
        public string? ChronicConditions { get; set; }
        public string? MicrochipNumber { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }
}
