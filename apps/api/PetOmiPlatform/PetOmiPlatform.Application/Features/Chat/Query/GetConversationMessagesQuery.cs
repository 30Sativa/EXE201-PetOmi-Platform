using MediatR;
using PetOmiPlatform.Application.Features.Chat.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Chat.Query;

public class GetConversationMessagesQuery(Guid UserId, Guid ConversationId, int Skip = 0, int Take = 50)
    : IRequest<List<ChatMessageResponse>>
{
    public Guid UserId { get; } = UserId;
    public Guid ConversationId { get; } = ConversationId;
    public int Skip { get; } = Skip;
    public int Take { get; } = Take;
}
