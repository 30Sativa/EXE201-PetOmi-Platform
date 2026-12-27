namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public sealed class AdminUserBehaviorDailyItem
{
    public string Date { get; set; } = string.Empty;
    public int ActiveUsers { get; set; }
    public int Sessions { get; set; }
    public int Conversations { get; set; }
    public int PetsCreated { get; set; }
    public int OwnerMessages { get; set; }
    public int AiResponses { get; set; }
    public int MedicalNotes { get; set; }
    public int RemindersCreated { get; set; }
}
