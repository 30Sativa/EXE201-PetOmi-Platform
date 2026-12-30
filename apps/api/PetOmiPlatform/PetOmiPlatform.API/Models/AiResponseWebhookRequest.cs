using System.Text.Json.Serialization;
using PetOmiPlatform.Application.Features.Chat.DTOs.Response;

namespace PetOmiPlatform.API.Models;

public class AiResponseWebhookRequest
{
    [JsonPropertyName("message_id")]
    public Guid MessageId { get; set; }
    [JsonPropertyName("user_id")]
    public Guid UserId { get; set; }
    [JsonPropertyName("conversation_id")]
    public Guid ConversationId { get; set; }
    [JsonPropertyName("response")]
    public string? Response { get; set; }
    [JsonPropertyName("intent")]
    public string? Intent { get; set; }
    [JsonPropertyName("urgency_level")]
    public string? UrgencyLevel { get; set; }
    [JsonPropertyName("rag_used")]
    public bool RagUsed { get; set; }
    [JsonPropertyName("chunks_used")]
    public int? ChunksUsed { get; set; }
    [JsonPropertyName("vet_recommendation")]
    public string? VetRecommendation { get; set; }
    [JsonPropertyName("model")]
    public string? Model { get; set; }
    [JsonPropertyName("tokens_input")]
    public int? TokensInput { get; set; }
    [JsonPropertyName("tokens_output")]
    public int? TokensOutput { get; set; }
    [JsonPropertyName("sources")]
    public List<SourceEntryDto>? Sources { get; set; }
    [JsonPropertyName("status")]
    public string? Status { get; set; }
    [JsonPropertyName("error_message")]
    public string? ErrorMessage { get; set; }
}
