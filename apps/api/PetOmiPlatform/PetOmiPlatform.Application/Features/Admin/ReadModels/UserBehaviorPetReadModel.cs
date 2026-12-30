namespace PetOmiPlatform.Application.Features.Admin.ReadModels;

public sealed record UserBehaviorPetReadModel(
    Guid PetId,
    Guid UserId,
    string Name,
    DateTime CreatedAt);
