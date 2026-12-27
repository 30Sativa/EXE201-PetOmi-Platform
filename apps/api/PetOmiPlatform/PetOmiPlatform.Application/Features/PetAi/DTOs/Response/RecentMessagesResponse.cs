namespace PetOmiPlatform.Application.Features.PetAi.DTOs.Response;

public class RecentMessagesResponse
{
    public Guid ConversationId { get; set; }
    public Guid UserId { get; set; }
    public Guid? PetId { get; set; }
    public string? Title { get; set; }
    public List<ConversationMessageDto> Messages { get; set; } = new();
    public int TotalCount { get; set; }
}
