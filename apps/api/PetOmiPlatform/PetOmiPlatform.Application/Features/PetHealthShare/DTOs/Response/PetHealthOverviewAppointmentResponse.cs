namespace PetOmiPlatform.Application.Features.PetHealthShare.DTOs.Response
{
    public class PetHealthOverviewAppointmentResponse
    {
        public Guid AppointmentId { get; set; }
        public Guid ClinicId { get; set; }
        public Guid? VetClinicId { get; set; }
        public Guid? ServiceId { get; set; }
        public DateOnly AppointmentDate { get; set; }
        public TimeOnly StartTime { get; set; }
        public TimeOnly EndTime { get; set; }
        public string AppointmentType { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public string? Notes { get; set; }
        public bool IsWalkIn { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
