namespace PetOmiPlatform.Application.Features.Chat.DTOs.Response;

public class ChatConversationResponse
{
    public Guid ConversationId { get; set; }
    public Guid UserId { get; set; }
    public Guid? PetId { get; set; }
    public string? Title { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
}
