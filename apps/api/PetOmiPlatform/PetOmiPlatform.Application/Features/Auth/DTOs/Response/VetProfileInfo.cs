namespace PetOmiPlatform.Application.Features.Auth.DTOs.Response
{
    public class VetProfileInfo
    {
        public Guid VetProfileId { get; set; }
        public string? Specialization { get; set; }
        public string? LicenseNumber { get; set; }
        public bool IsActive { get; set; }
    }
}
