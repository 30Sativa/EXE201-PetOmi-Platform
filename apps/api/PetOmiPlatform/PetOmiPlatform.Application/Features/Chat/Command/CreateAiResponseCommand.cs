using MediatR;
using PetOmiPlatform.Application.Features.Chat.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Chat.Command;

public record CreateAiResponseCommand(
    Guid SourceMessageId,
    Guid ConversationId,
    string? Response,
    string? Status,
    string? ErrorMessage,
    string? Intent,
    string? UrgencyLevel,
    bool RagUsed,
    int ChunksUsed,
    string? VetRecommendation,
    string? Model,
    int TokensInput,
    int TokensOutput,
    List<SourceEntryDto>? Sources
) : IRequest<ChatMessageResponse>
{
    /// <summary>The AI service could not answer, so the user sees an error instead.</summary>
    public static CreateAiResponseCommand Failed(Guid sourceMessageId, Guid conversationId, string errorMessage) => new(
        SourceMessageId: sourceMessageId,
        ConversationId: conversationId,
        Response: null,
        Status: "failed",
        ErrorMessage: errorMessage,
        Intent: null,
        UrgencyLevel: null,
        RagUsed: false,
        ChunksUsed: 0,
        VetRecommendation: null,
        Model: null,
        TokensInput: 0,
        TokensOutput: 0,
        Sources: null);
}
