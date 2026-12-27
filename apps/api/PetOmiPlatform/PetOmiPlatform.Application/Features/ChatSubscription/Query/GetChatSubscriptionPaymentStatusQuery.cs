using MediatR;
using PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Query;

public record GetChatSubscriptionPaymentStatusQuery(
    Guid OwnerUserId,
    Guid PaymentId) : IRequest<ChatSubscriptionPaymentResponse>;
