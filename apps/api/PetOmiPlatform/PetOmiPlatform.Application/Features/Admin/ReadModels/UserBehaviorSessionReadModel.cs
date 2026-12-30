namespace PetOmiPlatform.Application.Features.Admin.ReadModels;

public sealed record UserBehaviorSessionReadModel(
    Guid UserId,
    DateTime CreatedAt,
    DateTime? LogoutAt);
