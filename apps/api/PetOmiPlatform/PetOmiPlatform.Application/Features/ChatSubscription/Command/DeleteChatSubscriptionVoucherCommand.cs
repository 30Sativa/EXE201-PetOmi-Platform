using MediatR;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Command;

public record DeleteChatSubscriptionVoucherCommand(Guid VoucherId) : IRequest;
