using MediatR;
using PetOmiPlatform.Application.Features.Invoice.DTOs.Request;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Command;

public record HandleChatSubscriptionSePayPaymentCommand(
    SePayWebhookRequest Payload,
    string? RawPayload) : IRequest<bool>;
