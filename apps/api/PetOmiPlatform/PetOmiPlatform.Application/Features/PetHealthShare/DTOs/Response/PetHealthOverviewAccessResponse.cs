namespace PetOmiPlatform.Application.Features.PetHealthShare.DTOs.Response
{
    public class PetHealthOverviewAccessResponse
    {
        public string Source { get; set; } = null!;
        public string Scope { get; set; } = null!;
        public DateTime? ExpiresAt { get; set; }
    }
}
