using MediatR;
using PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;
using PetOmiPlatform.Application.Features.ChatSubscription.Mappers;
using PetOmiPlatform.Application.Features.ChatSubscription.Query;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Handler;

public class GetChatSubscriptionVouchersQueryHandler
    : IRequestHandler<GetChatSubscriptionVouchersQuery, List<ChatSubscriptionVoucherResponse>>
{
    private readonly IChatSubscriptionVoucherRepository _voucherRepository;

    public GetChatSubscriptionVouchersQueryHandler(IChatSubscriptionVoucherRepository voucherRepository)
    {
        _voucherRepository = voucherRepository;
    }

    public async Task<List<ChatSubscriptionVoucherResponse>> Handle(
        GetChatSubscriptionVouchersQuery request,
        CancellationToken cancellationToken)
    {
        var vouchers = await _voucherRepository.GetLatestAsync(request.Take);
        return vouchers.Select(v => v.ToResponse()).ToList();
    }
}
