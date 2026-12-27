using System.Text.RegularExpressions;
using MediatR;
using Microsoft.Extensions.Logging;
using PetOmiPlatform.Application.Features.ChatSubscription.Command;
using PetOmiPlatform.Application.Features.ChatSubscription.Services;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Handler;

public class HandleChatSubscriptionSePayPaymentCommandHandler
    : IRequestHandler<HandleChatSubscriptionSePayPaymentCommand, bool>
{
    private static readonly Regex ReferenceCandidateRegex = new(
        @"[A-Za-z]{2,10}\d{6,8}",
        RegexOptions.Compiled);

    private readonly IChatSubscriptionPlanRepository _planRepository;
    private readonly PremiumActivator _premiumActivator;
    private readonly IChatSubscriptionPaymentRepository _paymentRepository;
    private readonly IChatSubscriptionVoucherRepository _voucherRepository;
    private readonly ISePayService _sePayService;
    private readonly IUnitOfWork _unitOfWork;
    private readonly ILogger<HandleChatSubscriptionSePayPaymentCommandHandler> _logger;

    public HandleChatSubscriptionSePayPaymentCommandHandler(
        IChatSubscriptionPlanRepository planRepository,
        PremiumActivator premiumActivator,
        IChatSubscriptionPaymentRepository paymentRepository,
        IChatSubscriptionVoucherRepository voucherRepository,
        ISePayService sePayService,
        IUnitOfWork unitOfWork,
        ILogger<HandleChatSubscriptionSePayPaymentCommandHandler> logger)
    {
        _planRepository = planRepository;
        _premiumActivator = premiumActivator;
        _paymentRepository = paymentRepository;
        _voucherRepository = voucherRepository;
        _sePayService = sePayService;
        _unitOfWork = unitOfWork;
        _logger = logger;
    }

    public async Task<bool> Handle(
        HandleChatSubscriptionSePayPaymentCommand request,
        CancellationToken cancellationToken)
    {
        var providerTransactionId = request.Payload.Id.ToString();
        if (await _paymentRepository.ProviderTransactionExistsAsync(PaymentProvider.SePay, providerTransactionId))
        {
            return true;
        }

        var payment = await FindPaymentAsync(request.Payload.Code, request.Payload.ReferenceCode, request.Payload.Content);
        if (payment == null)
        {
            LogUnused(providerTransactionId, null, "no payment has this reference");
            return false;
        }

        var now = DateTime.UtcNow;
        if (!string.Equals(request.Payload.TransferType, "in", StringComparison.OrdinalIgnoreCase))
        {
            return true;
        }

        var platformAccount = _sePayService.GetPlatformPaymentAccount();
        if (platformAccount != null &&
            !string.Equals(platformAccount.BankAccountNo, request.Payload.AccountNumber, StringComparison.OrdinalIgnoreCase))
        {
            LogUnused(providerTransactionId, payment, "it arrived in another account");
            return true;
        }

        if (!payment.CanBePaid(now))
        {
            if (await _paymentRepository.TryExpireAsync(payment.Id, now))
            {
                payment.MarkExpired(now);
                payment.ReleaseVoucherReservation(now);
            }
            LogUnused(providerTransactionId, payment, "the payment is no longer open");
            return true;
        }

        // Each QR reference represents one fixed subscription payment. Do not
        // activate Premium from a partial or unrelated overpayment.
        if (request.Payload.TransferAmount != payment.Amount)
        {
            LogUnused(providerTransactionId, payment, "the amount differs");
            return true;
        }

        var plan = await _planRepository.GetByIdAsync(payment.PlanId);
        if (plan == null || plan.IsFree)
        {
            LogUnused(providerTransactionId, payment, "the plan cannot be bought");
            return true;
        }

        if (!await _paymentRepository.TryClaimAsync(payment.Id, now))
        {
            return true;
        }

        var subscription = await _premiumActivator.ActivateAsync(payment.OwnerUserId, plan, now);

        payment.MarkPaid(subscription.Id, providerTransactionId, now, request.RawPayload);
        await _paymentRepository.UpdateAsync(payment);

        if (payment.VoucherId.HasValue)
        {
            var hadReservation = payment.ReleaseVoucherReservation(now);
            await _voucherRepository.CompleteReservationAsync(
                payment.VoucherId.Value,
                hadReservation,
                now);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return true;
    }

    /// <summary>The money is in the account, but nobody gets Premium for it; the log is where support can find that.</summary>
    private void LogUnused(string providerTransactionId, ChatSubscriptionPaymentDomain? payment, string reason) =>
        _logger.LogWarning(
            "SePay transaction {TransactionId} did not activate Premium for payment {PaymentId}: {Reason}.",
            providerTransactionId,
            payment?.Id,
            reason);

    private async Task<ChatSubscriptionPaymentDomain?> FindPaymentAsync(
        string? code,
        string? referenceCode,
        string content)
    {
        foreach (var candidate in ExtractReferenceCandidates(code, referenceCode, content))
        {
            if (!_sePayService.IsValidPaymentReference(candidate))
                continue;

            var payment = await _paymentRepository.GetByReferenceAsync(candidate);
            if (payment != null)
            {
                return payment;
            }
        }

        return null;
    }

    private static IEnumerable<string> ExtractReferenceCandidates(
        string? code,
        string? referenceCode,
        string content)
    {
        var candidates = new List<string>();
        AddCandidate(candidates, code);
        AddCandidate(candidates, referenceCode);

        foreach (Match match in ReferenceCandidateRegex.Matches(content ?? string.Empty))
        {
            AddCandidate(candidates, match.Value);
        }

        return candidates.Distinct(StringComparer.OrdinalIgnoreCase);
    }

    private static void AddCandidate(List<string> candidates, string? value)
    {
        if (string.IsNullOrWhiteSpace(value))
            return;

        candidates.Add(value.Trim().ToUpperInvariant());
    }
}
