using MediatR;
using PetOmiPlatform.Application.Features.Chat.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Chat.Query;

public class GetUserConversationsQuery(Guid UserId, int Take = 50)
    : IRequest<List<ChatConversationResponse>>
{
    public Guid UserId { get; } = UserId;
    public int Take { get; } = Take;
}
