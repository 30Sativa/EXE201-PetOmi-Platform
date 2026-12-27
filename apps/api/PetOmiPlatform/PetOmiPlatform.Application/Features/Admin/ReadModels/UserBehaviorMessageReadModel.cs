namespace PetOmiPlatform.Application.Features.Admin.ReadModels;

public sealed record UserBehaviorMessageReadModel(
    Guid MessageId,
    Guid ConversationId,
    Guid UserId,
    string SenderRole,
    string Content,
    string? Intent,
    DateTime CreatedAt);
