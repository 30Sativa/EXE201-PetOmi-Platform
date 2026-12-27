using MediatR;
using PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Query;

public record GetChatSubscriptionVouchersQuery(int Take) : IRequest<List<ChatSubscriptionVoucherResponse>>;
