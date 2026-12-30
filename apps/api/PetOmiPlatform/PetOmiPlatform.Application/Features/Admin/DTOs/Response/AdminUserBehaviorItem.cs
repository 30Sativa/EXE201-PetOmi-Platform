namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public sealed class AdminUserBehaviorItem
{
    public Guid UserId { get; set; }
    public string Email { get; set; } = string.Empty;
    public string? FullName { get; set; }
    public bool IsSynthetic { get; set; }
    public string AccountCreatedAt { get; set; } = string.Empty;
    public List<string> PetNames { get; set; } = new();
    public int ActiveDays { get; set; }
    public int Sessions { get; set; }
    public int Conversations { get; set; }
    public int OwnerMessages { get; set; }
    public int AiResponses { get; set; }
    public int MedicalNotes { get; set; }
    public int RemindersCreated { get; set; }
    public int FeaturesUsed { get; set; }
    public int TotalActions { get; set; }
    public int EngagementScore { get; set; }
    public string Segment { get; set; } = string.Empty;
    public string SegmentLabel { get; set; } = string.Empty;
    public string? FirstActivityAt { get; set; }
    public string? LastActivityAt { get; set; }
    public bool HasPet { get; set; }
    public bool UsedServiceInRange { get; set; }
    public bool IsReturning { get; set; }
}
