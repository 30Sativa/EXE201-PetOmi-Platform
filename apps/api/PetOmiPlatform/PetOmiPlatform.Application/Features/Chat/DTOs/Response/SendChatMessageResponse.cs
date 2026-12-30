namespace PetOmiPlatform.Application.Features.Chat.DTOs.Response;

public class SendChatMessageResponse
{
    public Guid MessageId { get; set; }
    public Guid ConversationId { get; set; }
    public string Status { get; set; } = null!;
    public DateTime CreatedAt { get; set; }
}
