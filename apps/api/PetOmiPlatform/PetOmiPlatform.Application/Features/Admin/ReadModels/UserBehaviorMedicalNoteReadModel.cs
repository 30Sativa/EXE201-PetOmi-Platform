namespace PetOmiPlatform.Application.Features.Admin.ReadModels;

public sealed record UserBehaviorMedicalNoteReadModel(
    Guid MedicalRecordId,
    Guid UserId,
    DateTime CreatedAt);
