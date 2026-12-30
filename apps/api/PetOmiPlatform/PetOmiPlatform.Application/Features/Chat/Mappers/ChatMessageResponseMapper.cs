using System.Text.Json;
using PetOmiPlatform.Application.Features.Chat.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.Chat.Mappers;

public static class ChatMessageResponseMapper
{
    public static ChatMessageResponse ToResponse(this ChatMessageDomain message) => new()
    {
        MessageId = message.Id,
        ConversationId = message.ConversationId,
        SenderRole = message.SenderRole.ToString(),
        Status = message.Status.ToString(),
        Content = message.Content,
        Intent = message.Intent,
        UrgencyLevel = message.UrgencyLevel,
        VetRecommendation = message.VetRecommendation,
        RagUsed = message.RagUsed,
        ChunksUsed = message.ChunksUsed,
        Model = message.Model,
        TokensInput = message.TokensInput,
        TokensOutput = message.TokensOutput,
        Sources = ReadSources(message.SourcesJson),
        IsActive = message.IsActive,
        CreatedAt = message.CreatedAt
    };

    private static List<SourceEntryDto> ReadSources(string? sourcesJson)
    {
        if (string.IsNullOrWhiteSpace(sourcesJson))
            return [];

        try
        {
            return JsonSerializer.Deserialize<List<SourceEntryDto>>(sourcesJson) ?? [];
        }
        catch (JsonException)
        {
            // An answer without its sources is still worth showing.
            return [];
        }
    }
}
