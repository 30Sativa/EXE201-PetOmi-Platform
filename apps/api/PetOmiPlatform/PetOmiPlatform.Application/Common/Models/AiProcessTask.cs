namespace PetOmiPlatform.Application.Common.Models;

/// <summary>A chat message to be answered by the AI service, with what the plan of its owner allows.</summary>
public record AiProcessTask(
    Guid MessageId,
    Guid ConversationId,
    Guid UserId,
    string Content,
    Guid? PetId,
    string SubscriptionPlan,
    int PriorityLevel,
    bool DeepRagEnabled);
