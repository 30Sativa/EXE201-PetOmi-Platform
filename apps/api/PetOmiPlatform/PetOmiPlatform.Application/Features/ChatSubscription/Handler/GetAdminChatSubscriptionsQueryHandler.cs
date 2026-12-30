using MediatR;
using PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;
using PetOmiPlatform.Application.Features.ChatSubscription.Mappers;
using PetOmiPlatform.Application.Features.ChatSubscription.Query;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Handler;

public class GetAdminChatSubscriptionsQueryHandler
    : IRequestHandler<GetAdminChatSubscriptionsQuery, AdminChatSubscriptionsResponse>
{
    private readonly IChatSubscriptionPlanRepository _planRepository;
    private readonly IChatSubscriptionVoucherRepository _voucherRepository;
    private readonly IChatSubscriptionReportRepository _reportRepository;

    public GetAdminChatSubscriptionsQueryHandler(
        IChatSubscriptionPlanRepository planRepository,
        IChatSubscriptionVoucherRepository voucherRepository,
        IChatSubscriptionReportRepository reportRepository)
    {
        _planRepository = planRepository;
        _voucherRepository = voucherRepository;
        _reportRepository = reportRepository;
    }

    public async Task<AdminChatSubscriptionsResponse> Handle(
        GetAdminChatSubscriptionsQuery request,
        CancellationToken cancellationToken)
    {
        var take = Math.Clamp(request.Take, 1, 200);
        var plans = await _planRepository.GetActiveAsync();
        var subscriptions = await _reportRepository.GetSubscriptionsAsync(take);
        var payments = await _reportRepository.GetPaymentsAsync(take);
        var vouchers = await _voucherRepository.GetLatestAsync(take);

        return new AdminChatSubscriptionsResponse
        {
            Plans = plans.Select(p => p.ToResponse()).ToList(),
            Subscriptions = subscriptions.Select(s => s.ToResponse()).ToList(),
            Payments = payments.Select(p => p.ToResponse()).ToList(),
            Vouchers = vouchers.Select(v => v.ToResponse()).ToList()
        };
    }
}
