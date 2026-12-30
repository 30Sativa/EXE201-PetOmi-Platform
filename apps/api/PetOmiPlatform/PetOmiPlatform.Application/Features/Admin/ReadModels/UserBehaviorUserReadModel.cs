namespace PetOmiPlatform.Application.Features.Admin.ReadModels;

public sealed record UserBehaviorUserReadModel(
    Guid UserId,
    string Email,
    string? FullName,
    bool IsSynthetic,
    DateTime CreatedAt);
