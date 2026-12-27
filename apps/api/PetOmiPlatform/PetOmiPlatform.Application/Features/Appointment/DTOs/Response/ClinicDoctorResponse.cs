namespace PetOmiPlatform.Application.Features.Appointment.DTOs.Response
{
    public class ClinicDoctorResponse
    {
        public Guid VetClinicId { get; set; }
        public Guid VetProfileId { get; set; }
        public Guid UserId { get; set; }
        public string? FullName { get; set; }
        public string? AvatarUrl { get; set; }
        public string? Specialization { get; set; }
        public string RoleName { get; set; } = null!;
    }
}
