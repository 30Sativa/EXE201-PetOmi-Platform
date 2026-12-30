using MediatR;
using PetOmiPlatform.Application.Features.Chat.DTOs.Response;
using PetOmiPlatform.Application.Features.Chat.Mappers;
using PetOmiPlatform.Application.Features.Chat.Query;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Chat.Handler;

public class GetConversationMessagesQueryHandler : IRequestHandler<GetConversationMessagesQuery, List<ChatMessageResponse>>
{
    private readonly IChatMessageRepository _chatMessageRepository;

    public GetConversationMessagesQueryHandler(IChatMessageRepository chatMessageRepository)
    {
        _chatMessageRepository = chatMessageRepository;
    }

    public async Task<List<ChatMessageResponse>> Handle(GetConversationMessagesQuery query, CancellationToken ct)
    {
        var result = await _chatMessageRepository.GetConversationWithMessagesAsync(
            query.ConversationId, query.Skip, query.Take);

        if (result == null)
            throw new UnauthorizedAccessException("Access denied or conversation not found.");

        if (result.Value.Conversation?.UserId != query.UserId)
            throw new UnauthorizedAccessException("Access denied or conversation not found.");

        return result.Value.Messages.Select(message => message.ToResponse()).ToList();
    }
}
