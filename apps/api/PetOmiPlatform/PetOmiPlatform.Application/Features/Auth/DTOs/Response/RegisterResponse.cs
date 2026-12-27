namespace PetOmiPlatform.Application.Features.Auth.DTOs.Response
{
    public class RegisterResponse
    {
        public Guid UserId { get; set; }
        public string Email { get; set; } = null!;
    }
}
