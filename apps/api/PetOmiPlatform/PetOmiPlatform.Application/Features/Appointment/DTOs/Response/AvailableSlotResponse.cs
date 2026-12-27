namespace PetOmiPlatform.Application.Features.Appointment.DTOs.Response
{
    public class AvailableSlotResponse
    {
        public Guid VetClinicId { get; set; }
        public string? DoctorName { get; set; }
        public TimeOnly StartTime { get; set; }
        public TimeOnly EndTime { get; set; }
        public bool IsAvailable { get; set; }
    }
}
