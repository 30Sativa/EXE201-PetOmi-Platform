namespace PetOmiPlatform.Application.Features.PetAi.DTOs.Response;

public class ConversationMessageDto
{
    public Guid MessageId { get; set; }
    public string SenderRole { get; set; } = null!;
    public string Content { get; set; } = null!;
    public string? Intent { get; set; }
    public string? UrgencyLevel { get; set; }
    public bool RagUsed { get; set; }
    public int? ChunksUsed { get; set; }
    public string? Model { get; set; }
    public int TokensInput { get; set; }
    public int TokensOutput { get; set; }
    public DateTime CreatedAt { get; set; }
}
