using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.ChatSubscription.Services;

/// <summary>What an owner is about to pay for: the plan, its price after discounts and the account that receives it.</summary>
public sealed record PremiumCheckout(
    ChatSubscriptionPlanDomain Plan,
    PetDomain? Pet,
    ChatSubscriptionVoucherDomain? Voucher,
    SePayPlatformAccount Account,
    decimal OriginalAmount,
    decimal DiscountAmount,
    int EarlyBirdPercent)
{
    public decimal FinalAmount => Math.Max(0m, OriginalAmount - DiscountAmount);

    /// <summary>Whether an open payment is for exactly this checkout, so that its QR code can be shown again.</summary>
    public bool Matches(ChatSubscriptionPaymentDomain payment)
    {
        return payment.PlanId == Plan.Id
            && payment.PetId == Pet?.Id
            && payment.OriginalAmount == OriginalAmount
            && payment.DiscountAmount == DiscountAmount
            && payment.Amount == FinalAmount
            && string.Equals(
                ChatSubscriptionVoucherDomain.NormalizeCode(payment.VoucherCode),
                ChatSubscriptionVoucherDomain.NormalizeCode(Voucher?.Code),
                StringComparison.Ordinal)
            && string.Equals(payment.BankAccountNo.Trim(), Account.BankAccountNo.Trim(), StringComparison.Ordinal)
            && string.Equals(payment.BankCode.Trim(), Account.BankCode.Trim(), StringComparison.OrdinalIgnoreCase);
    }
}
