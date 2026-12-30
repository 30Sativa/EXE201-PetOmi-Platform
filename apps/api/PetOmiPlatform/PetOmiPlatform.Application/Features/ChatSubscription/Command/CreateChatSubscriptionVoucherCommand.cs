using MediatR;
using PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Request;
using PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Command;

public record CreateChatSubscriptionVoucherCommand(
    Guid AdminUserId,
    ChatSubscriptionVoucherRequest Request) : IRequest<ChatSubscriptionVoucherResponse>;
