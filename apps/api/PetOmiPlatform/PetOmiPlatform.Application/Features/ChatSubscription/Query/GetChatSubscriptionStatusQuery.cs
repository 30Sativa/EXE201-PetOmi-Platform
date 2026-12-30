using MediatR;
using PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Query;

public record GetChatSubscriptionStatusQuery(
    Guid OwnerUserId,
    Guid? PetId) : IRequest<ChatSubscriptionStatusResponse>;
