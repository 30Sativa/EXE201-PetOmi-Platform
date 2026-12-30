namespace PetOmiPlatform.Application.Features.UserProfile.DTOs.Response
{
    public class CompleteProfileResponse
    {
        public Guid ProfileId { get; set; }
        public Guid UserId { get; set; }
        public string? FullName { get; set; }
        public string? Phone { get; set; }
        public DateOnly? DateOfBirth { get; set; }
        public string? Gender { get; set; }
        public string? Address { get; set; }
        public bool IsProfileCompleted { get; set; }
    }
}
