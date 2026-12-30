using MediatR;
using PetOmiPlatform.Application.Features.Chat.DTOs.Response;
using PetOmiPlatform.Application.Features.Chat.Query;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Chat.Handler;

public class GetUserConversationsQueryHandler : IRequestHandler<GetUserConversationsQuery, List<ChatConversationResponse>>
{
    private readonly IConversationRepository _conversationRepository;

    public GetUserConversationsQueryHandler(IConversationRepository conversationRepository)
    {
        _conversationRepository = conversationRepository;
    }

    public async Task<List<ChatConversationResponse>> Handle(GetUserConversationsQuery query, CancellationToken ct)
    {
        var conversations = await _conversationRepository.GetByUserIdAsync(query.UserId, query.Take);

        return conversations.Select(conversation => new ChatConversationResponse
        {
            ConversationId = conversation.Id,
            UserId = conversation.UserId,
            PetId = conversation.PetId,
            Title = conversation.Title,
            IsActive = conversation.IsActive,
            CreatedAt = conversation.CreatedAt,
            UpdatedAt = conversation.UpdatedAt
        }).ToList();
    }
}
