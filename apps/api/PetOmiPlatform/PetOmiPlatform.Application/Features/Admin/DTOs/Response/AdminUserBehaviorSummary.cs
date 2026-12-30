namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public sealed class AdminUserBehaviorSummary
{
    public int UsersInDataset { get; set; }
    public int NewUsers { get; set; }
    public int ActiveUsers { get; set; }
    public int ActivatedUsers { get; set; }
    public int ReturningUsers { get; set; }
    public int DormantUsers { get; set; }
    public int PetsCreated { get; set; }
    public int Conversations { get; set; }
    public int OwnerMessages { get; set; }
    public int AiResponses { get; set; }
    public int MedicalNotes { get; set; }
    public int RemindersCreated { get; set; }
    public int TotalSessions { get; set; }
    public decimal AverageSessionMinutes { get; set; }
    public decimal AverageDailyActiveUsers { get; set; }
    public decimal EngagementRate { get; set; }
    public decimal ActivationRate { get; set; }
    public decimal ReturnRate { get; set; }
}
