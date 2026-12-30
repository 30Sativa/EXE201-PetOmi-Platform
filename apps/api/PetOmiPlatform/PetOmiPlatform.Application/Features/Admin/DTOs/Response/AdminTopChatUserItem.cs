namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public sealed class AdminTopChatUserItem
{
    public Guid UserId { get; set; }
    public string Email { get; set; } = string.Empty;
    public string? FullName { get; set; }
    public int Questions { get; set; }
    public int Conversations { get; set; }
    public int ActiveDays { get; set; }
}
