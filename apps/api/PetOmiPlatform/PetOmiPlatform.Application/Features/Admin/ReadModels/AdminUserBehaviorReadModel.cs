namespace PetOmiPlatform.Application.Features.Admin.ReadModels;

public sealed class AdminUserBehaviorReadModel
{
    public List<UserBehaviorUserReadModel> Users { get; init; } = new();
    public List<UserBehaviorPetReadModel> Pets { get; init; } = new();
    public List<UserBehaviorSessionReadModel> Sessions { get; init; } = new();
    public List<UserBehaviorMessageReadModel> Messages { get; init; } = new();
    public List<UserBehaviorMedicalNoteReadModel> MedicalNotes { get; init; } = new();
    public List<UserBehaviorReminderReadModel> Reminders { get; init; } = new();
}
