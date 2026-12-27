namespace PetOmiPlatform.Application.Features.Admin.ReadModels;

public sealed record UserBehaviorReminderReadModel(
    Guid ReminderId,
    Guid UserId,
    DateTime CreatedAt);
