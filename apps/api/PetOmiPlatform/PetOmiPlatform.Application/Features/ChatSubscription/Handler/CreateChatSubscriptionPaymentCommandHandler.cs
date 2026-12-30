using MediatR;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.ChatSubscription.Command;
using PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;
using PetOmiPlatform.Application.Features.ChatSubscription.Services;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Handler;

public class CreateChatSubscriptionPaymentCommandHandler
    : IRequestHandler<CreateChatSubscriptionPaymentCommand, ChatSubscriptionPaymentResponse>
{
    private readonly IChatSubscriptionPlanRepository _planRepository;
    private readonly IChatSubscriptionPaymentRepository _paymentRepository;
    private readonly IChatSubscriptionVoucherRepository _voucherRepository;
    private readonly IInvoiceRepository _invoiceRepository;
    private readonly IPetRepository _petRepository;
    private readonly ISePayService _sePayService;
    private readonly IPromotionSettingsService _promotionSettings;
    private readonly PremiumActivator _premiumActivator;

    public CreateChatSubscriptionPaymentCommandHandler(
        IChatSubscriptionPlanRepository planRepository,
        IChatSubscriptionPaymentRepository paymentRepository,
        IChatSubscriptionVoucherRepository voucherRepository,
        IInvoiceRepository invoiceRepository,
        IPetRepository petRepository,
        ISePayService sePayService,
        IPromotionSettingsService promotionSettings,
        PremiumActivator premiumActivator)
    {
        _planRepository = planRepository;
        _paymentRepository = paymentRepository;
        _voucherRepository = voucherRepository;
        _invoiceRepository = invoiceRepository;
        _petRepository = petRepository;
        _sePayService = sePayService;
        _promotionSettings = promotionSettings;
        _premiumActivator = premiumActivator;
    }

    public async Task<ChatSubscriptionPaymentResponse> Handle(
        CreateChatSubscriptionPaymentCommand command,
        CancellationToken cancellationToken)
    {
        var plan = await _planRepository.GetByCodeAsync(command.Request.PlanCode)
            ?? throw new NotFoundException("Khong tim thay goi chat AI.");

        if (plan.IsFree || plan.PriceMonthly <= 0)
            throw new ConflictException("Goi Free khong can tao thanh toan.");

        PetDomain? pet = null;
        if (command.Request.PetId.HasValue)
        {
            pet = await _petRepository.GetByIdAsync(command.Request.PetId.Value)
                ?? throw new NotFoundException("Pet", command.Request.PetId.Value);
            pet.EnsureActive();
            pet.EnsureOwner(command.OwnerUserId);
        }

        var account = _sePayService.GetPlatformPaymentAccount()
            ?? throw new ConflictException("Chua cau hinh tai khoan SePay platform cho subscription chat.");

        var now = DateTime.UtcNow;
        await _paymentRepository.ExpirePendingForOwnerAsync(command.OwnerUserId, now);

        var checkout = await PriceAsync(command, plan, pet, account, now, cancellationToken);

        var openPayment = await _paymentRepository.GetOpenByOwnerAsync(command.OwnerUserId, now);
        if (openPayment != null)
        {
            if (checkout.Matches(openPayment))
                return await BuildResponseAsync(openPayment, checkout, checkout.EarlyBirdPercent);

            if (!await _paymentRepository.TryCancelOpenAsync(openPayment.Id, now))
            {
                // Another request of the same owner closed it first and may have opened the same checkout.
                var concurrentPayment = await _paymentRepository.GetOpenByOwnerAsync(command.OwnerUserId, now);
                if (concurrentPayment != null && checkout.Matches(concurrentPayment))
                    return await BuildResponseAsync(concurrentPayment, checkout, checkout.EarlyBirdPercent);

                throw new ConflictException("Thong tin thanh toan vua thay doi. Vui long thu lai.");
            }
        }

        if (checkout.Voucher != null && !await _voucherRepository.TryReserveAsync(checkout.Voucher.Id, now))
            throw new ConflictException("Voucher da het luot dung hoac khong con kha dung.");

        return checkout.FinalAmount == 0
            ? await CompleteFreeOfChargeAsync(command.OwnerUserId, checkout, now)
            : await OpenPaymentAsync(command.OwnerUserId, checkout, now, cancellationToken);
    }

    private async Task<PremiumCheckout> PriceAsync(
        CreateChatSubscriptionPaymentCommand command,
        ChatSubscriptionPlanDomain plan,
        PetDomain? pet,
        SePayPlatformAccount account,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var originalAmount = plan.PriceMonthly;
        var earlyBirdPercent = 0;
        var discountAmount = 0m;

        // Early-bird: giam % cho user trong nhung chu ky thanh toan dau (neu setting bat).
        var promo = await _promotionSettings.GetAsync(cancellationToken);
        if (promo.EarlyBirdEnabled && promo.EarlyBirdDiscountPercent > 0)
        {
            var paidCount = await _paymentRepository.CountPaidByOwnerAsync(command.OwnerUserId);
            if (paidCount < promo.EarlyBirdCycles)
            {
                earlyBirdPercent = Math.Min(promo.EarlyBirdDiscountPercent, 90);
                discountAmount = Math.Round(originalAmount * earlyBirdPercent / 100m, 0);
            }
        }

        ChatSubscriptionVoucherDomain? voucher = null;
        if (!string.IsNullOrWhiteSpace(command.Request.VoucherCode))
        {
            voucher = await _voucherRepository.GetByCodeAsync(command.Request.VoucherCode)
                ?? throw new NotFoundException("Khong tim thay voucher.");

            if (!voucher.CanApply(originalAmount, now))
                throw new ConflictException("Voucher khong kha dung hoac da het han.");

            var voucherDiscount = voucher.CalculateDiscount(originalAmount);
            if (voucherDiscount <= 0)
                throw new ConflictException("Voucher khong the ap dung cho goi nay.");

            discountAmount = Math.Min(originalAmount, discountAmount + voucherDiscount);
        }

        return new PremiumCheckout(plan, pet, voucher, account, originalAmount, discountAmount, earlyBirdPercent);
    }

    private async Task<ChatSubscriptionPaymentResponse> OpenPaymentAsync(
        Guid ownerUserId,
        PremiumCheckout checkout,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var paymentReference = await GenerateUniquePaymentReferenceAsync();
        var qrCodeUrl = _sePayService.BuildQrImageUrl(
            checkout.Account.BankAccountNo,
            checkout.Account.BankCode,
            checkout.FinalAmount,
            paymentReference);

        var payment = ChatSubscriptionPaymentDomain.CreatePending(
            planId: checkout.Plan.Id,
            ownerUserId: ownerUserId,
            petId: checkout.Pet?.Id,
            originalAmount: checkout.OriginalAmount,
            discountAmount: checkout.DiscountAmount,
            voucherId: checkout.Voucher?.Id,
            voucherCode: checkout.Voucher?.Code,
            amount: checkout.FinalAmount,
            paymentReference: paymentReference,
            qrCodeUrl: qrCodeUrl,
            bankAccountNo: checkout.Account.BankAccountNo,
            bankCode: checkout.Account.BankCode,
            expiresAtUtc: now.AddMinutes(30),
            hasVoucherReservation: checkout.Voucher != null);

        if (await _paymentRepository.TryAddOpenAsync(payment, cancellationToken))
            return await BuildResponseAsync(payment, checkout, checkout.EarlyBirdPercent);

        // Another request of the same owner opened a payment first: give the voucher back and show that one.
        if (payment.VoucherId.HasValue && payment.ReleaseVoucherReservation(now))
            await _voucherRepository.ReleaseReservationAsync(payment.VoucherId.Value, now);

        var concurrentPayment = await _paymentRepository.GetOpenByOwnerAsync(ownerUserId, now)
            ?? throw new ConflictException("Khong the tao QR thanh toan. Vui long thu lai.");
        return await BuildResponseAsync(concurrentPayment, checkout, earlyBirdPercent: 0);
    }

    /// <summary>Early-bird stops at 90%, so only a voucher can bring the price down to zero.</summary>
    private async Task<ChatSubscriptionPaymentResponse> CompleteFreeOfChargeAsync(
        Guid ownerUserId,
        PremiumCheckout checkout,
        DateTime now)
    {
        var voucher = checkout.Voucher!;
        var subscription = await _premiumActivator.ActivateAsync(ownerUserId, checkout.Plan, now);

        var payment = ChatSubscriptionPaymentDomain.CreateComplimentaryPaid(
            subscriptionId: subscription.Id,
            planId: checkout.Plan.Id,
            ownerUserId: ownerUserId,
            petId: checkout.Pet?.Id,
            originalAmount: checkout.OriginalAmount,
            discountAmount: checkout.DiscountAmount,
            voucherId: voucher.Id,
            voucherCode: voucher.Code,
            paymentReference: await GenerateUniquePaymentReferenceAsync(),
            paidAtUtc: now);

        await _paymentRepository.AddAsync(payment);
        await _voucherRepository.CompleteReservationAsync(voucher.Id, hadReservation: true, now);

        return await BuildResponseAsync(payment, checkout, checkout.EarlyBirdPercent);
    }

    /// <summary>A concurrent payment may be for another plan or pet than the one asked for.</summary>
    private async Task<ChatSubscriptionPaymentResponse> BuildResponseAsync(
        ChatSubscriptionPaymentDomain payment,
        PremiumCheckout checkout,
        int earlyBirdPercent)
    {
        var plan = payment.PlanId == checkout.Plan.Id
            ? checkout.Plan
            : await _planRepository.GetByIdAsync(payment.PlanId)
                ?? throw new NotFoundException("Khong tim thay goi chat AI.");

        var pet = payment.PetId == checkout.Pet?.Id
            ? checkout.Pet
            : payment.PetId.HasValue
                ? await _petRepository.GetByIdAsync(payment.PetId.Value)
                : null;

        return new ChatSubscriptionPaymentResponse
        {
            PaymentId = payment.Id,
            PetId = pet?.Id,
            PetName = pet?.Name,
            PlanCode = plan.Code,
            PlanName = plan.Name,
            Status = payment.Status.ToString(),
            Amount = payment.Amount,
            OriginalAmount = payment.OriginalAmount,
            DiscountPercent = earlyBirdPercent,
            DiscountAmount = payment.DiscountAmount,
            VoucherCode = payment.VoucherCode,
            DiscountLabel = BuildDiscountLabel(earlyBirdPercent, payment.VoucherCode),
            Currency = payment.Currency,
            Provider = payment.Provider.ToString(),
            PaymentReference = payment.PaymentReference,
            QrCodeUrl = payment.QrCodeUrl,
            BankAccountNo = payment.BankAccountNo,
            BankCode = payment.BankCode,
            // SQL Server datetime does not preserve DateTimeKind. Always expose
            // payment timestamps as UTC so browser countdowns parse them correctly.
            ExpiresAt = ChatSubscriptionUtcDateTime.Normalize(payment.ExpiresAt),
            PaidAt = ChatSubscriptionUtcDateTime.Normalize(payment.PaidAt),
            SubscriptionId = payment.SubscriptionId
        };
    }

    private static string? BuildDiscountLabel(int earlyBirdPercent, string? voucherCode)
    {
        var labels = new List<string>();
        if (earlyBirdPercent > 0)
            labels.Add($"Early-bird {earlyBirdPercent}%");
        if (!string.IsNullOrWhiteSpace(voucherCode))
            labels.Add($"Voucher {voucherCode}");

        return labels.Count == 0 ? null : string.Join(" + ", labels);
    }

    private async Task<string> GenerateUniquePaymentReferenceAsync()
    {
        for (var attempt = 0; attempt < 8; attempt++)
        {
            var reference = _sePayService.GeneratePaymentReference();
            var subscriptionExists = await _paymentRepository.ReferenceExistsAsync(reference);
            if (subscriptionExists)
                continue;

            var invoiceExists = await _invoiceRepository.GetByPaymentReferenceAsync(reference);
            if (invoiceExists == null)
            {
                return reference;
            }
        }

        throw new ConflictException("Khong the tao ma thanh toan subscription duy nhat. Vui long thu lai.");
    }
}
