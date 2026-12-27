namespace PetOmiPlatform.Application.Features.Appointment.DTOs.Response
{
    public class AppointmentListItemResponse
    {
        public Guid AppointmentId { get; set; }
        public Guid ClinicId { get; set; }
        public Guid? ServiceId { get; set; }
        public Guid PetId { get; set; }
        public Guid? VetClinicId { get; set; }

        public DateOnly AppointmentDate { get; set; }
        public TimeOnly StartTime { get; set; }
        public TimeOnly EndTime { get; set; }

        public string AppointmentType { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public bool IsWalkIn { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}
