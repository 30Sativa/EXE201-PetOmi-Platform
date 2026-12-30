using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;
using PetOmiPlatform.Application.Features.ChatSubscription.Query;
using PetOmiPlatform.Application.Features.ChatSubscription.Services;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Handler;

public class GetChatSubscriptionPaymentStatusQueryHandler
    : IRequestHandler<GetChatSubscriptionPaymentStatusQuery, ChatSubscriptionPaymentResponse>
{
    private readonly IChatSubscriptionPlanRepository _planRepository;
    private readonly IChatSubscriptionPaymentRepository _paymentRepository;
    private readonly IPetRepository _petRepository;

    public GetChatSubscriptionPaymentStatusQueryHandler(
        IChatSubscriptionPlanRepository planRepository,
        IChatSubscriptionPaymentRepository paymentRepository,
        IPetRepository petRepository)
    {
        _planRepository = planRepository;
        _paymentRepository = paymentRepository;
        _petRepository = petRepository;
    }

    public async Task<ChatSubscriptionPaymentResponse> Handle(
        GetChatSubscriptionPaymentStatusQuery request,
        CancellationToken cancellationToken)
    {
        var payment = await _paymentRepository.GetByIdAsync(request.PaymentId)
            ?? throw new NotFoundException("Chat subscription payment", request.PaymentId);

        if (payment.OwnerUserId != request.OwnerUserId)
            throw new ForbiddenException("Khong co quyen xem thanh toan subscription nay.");

        var now = DateTime.UtcNow;
        if (await _paymentRepository.TryExpireAsync(payment.Id, now))
        {
            payment.MarkExpired(now);
            payment.ReleaseVoucherReservation(now);
        }

        var plan = await _planRepository.GetByIdAsync(payment.PlanId)
            ?? throw new NotFoundException("Khong tim thay goi chat AI.");
        PetOmiPlatform.Domain.Entities.PetDomain? pet = null;
        if (payment.PetId.HasValue)
        {
            pet = await _petRepository.GetByIdAsync(payment.PetId.Value)
                ?? throw new NotFoundException("Pet", payment.PetId.Value);
        }

        return new ChatSubscriptionPaymentResponse
        {
            PaymentId = payment.Id,
            PetId = payment.PetId,
            PetName = pet?.Name,
            PlanCode = plan.Code,
            PlanName = plan.Name,
            Status = payment.Status.ToString(),
            Amount = payment.Amount,
            OriginalAmount = payment.OriginalAmount,
            DiscountAmount = payment.DiscountAmount,
            VoucherCode = payment.VoucherCode,
            DiscountLabel = BuildDiscountLabel(payment),
            Currency = payment.Currency,
            Provider = payment.Provider.ToString(),
            PaymentReference = payment.PaymentReference,
            QrCodeUrl = payment.QrCodeUrl,
            BankAccountNo = payment.BankAccountNo,
            BankCode = payment.BankCode,
            // Database datetime values are stored in UTC but come back without a kind.
            // Return an ISO UTC timestamp so clients do not treat it as local time.
            ExpiresAt = ChatSubscriptionUtcDateTime.Normalize(payment.ExpiresAt),
            PaidAt = ChatSubscriptionUtcDateTime.Normalize(payment.PaidAt),
            SubscriptionId = payment.SubscriptionId
        };
    }

    private static string? BuildDiscountLabel(PetOmiPlatform.Domain.Entities.ChatSubscriptionPaymentDomain payment)
    {
        if (payment.DiscountAmount <= 0)
            return null;

        return string.IsNullOrWhiteSpace(payment.VoucherCode)
            ? "Ưu đãi"
            : $"Voucher {payment.VoucherCode}";
    }
}
