namespace PetOmiPlatform.Domain.Models
{
    public class DoctorScheduleWithDoctorDto
    {
        public Guid ScheduleId { get; set; }
        public Guid VetClinicId { get; set; }
        public Guid VetProfileId { get; set; }
        public int DayOfWeek { get; set; }
        public TimeOnly StartTime { get; set; }
        public TimeOnly EndTime { get; set; }
        public string? DoctorName { get; set; }
        public string? Specialization { get; set; }
    }
}
