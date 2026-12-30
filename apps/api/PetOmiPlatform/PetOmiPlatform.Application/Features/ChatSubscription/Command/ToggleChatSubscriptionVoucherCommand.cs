using MediatR;
using PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Command;

public record ToggleChatSubscriptionVoucherCommand(
    Guid VoucherId,
    bool IsActive) : IRequest<ChatSubscriptionVoucherResponse>;
