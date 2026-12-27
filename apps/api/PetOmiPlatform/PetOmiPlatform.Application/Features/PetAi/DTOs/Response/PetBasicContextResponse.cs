namespace PetOmiPlatform.Application.Features.PetAi.DTOs.Response;

public class PetBasicContextResponse
{
    public Guid PetId { get; set; }
    public string Name { get; set; } = null!;
    public string Species { get; set; } = null!;
    public string? Breed { get; set; }
    public string? Gender { get; set; }
    public DateOnly? DateOfBirth { get; set; }
    public bool IsBirthDateEstimated { get; set; }
    public string? AvatarUrl { get; set; }
    public Guid OwnerUserId { get; set; }
    public DateTime CreatedAt { get; set; }
    public int? AgeMonths { get; set; }
    public string? AgeFormatted { get; set; }
}
