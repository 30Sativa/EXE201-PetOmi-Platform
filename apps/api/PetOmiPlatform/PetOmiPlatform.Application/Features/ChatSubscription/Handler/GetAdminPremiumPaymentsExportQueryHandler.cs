using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;
using PetOmiPlatform.Application.Features.ChatSubscription.Query;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Handler;

public sealed class GetAdminPremiumPaymentsExportQueryHandler
    : IRequestHandler<GetAdminPremiumPaymentsExportQuery, AdminPremiumPaymentsExportResponse>
{
    private static readonly TimeSpan VietnamUtcOffset = TimeSpan.FromHours(7);
    private readonly IChatSubscriptionReportRepository _reportRepository;

    public GetAdminPremiumPaymentsExportQueryHandler(
        IChatSubscriptionReportRepository reportRepository)
    {
        _reportRepository = reportRepository;
    }

    public async Task<AdminPremiumPaymentsExportResponse> Handle(
        GetAdminPremiumPaymentsExportQuery request,
        CancellationToken cancellationToken)
    {
        if (request.FromDate.HasValue &&
            request.ToDate.HasValue &&
            request.ToDate.Value < request.FromDate.Value)
        {
            throw new BadRequestException("Ngày kết thúc phải bằng hoặc sau ngày bắt đầu.");
        }

        var fromPaidAtUtc = request.FromDate.HasValue
            ? ToUtc(request.FromDate.Value)
            : (DateTime?)null;
        var toPaidAtExclusiveUtc = request.ToDate.HasValue
            ? ToUtc(request.ToDate.Value.AddDays(1))
            : (DateTime?)null;

        var payments = await _reportRepository.GetPaidPremiumPaymentsAsync(
            fromPaidAtUtc,
            toPaidAtExclusiveUtc,
            cancellationToken);

        return new AdminPremiumPaymentsExportResponse
        {
            FromDate = request.FromDate,
            ToDate = request.ToDate,
            GeneratedAtUtc = DateTime.UtcNow,
            Items = payments
        };
    }

    private static DateTime ToUtc(DateOnly vietnamDate)
    {
        var localMidnight = vietnamDate.ToDateTime(TimeOnly.MinValue, DateTimeKind.Unspecified);
        return new DateTimeOffset(localMidnight, VietnamUtcOffset).UtcDateTime;
    }
}
