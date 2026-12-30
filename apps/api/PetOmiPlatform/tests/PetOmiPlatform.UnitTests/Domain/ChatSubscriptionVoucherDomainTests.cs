using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Exceptions;

namespace PetOmiPlatform.UnitTests.Domain;

public sealed class ChatSubscriptionVoucherDomainTests
{
    private static readonly DateTime Now = DateTime.UtcNow;

    [Theory]
    [InlineData(ChatSubscriptionVoucherDiscountType.Percent, 20, null, 99_000, 19_800)]
    [InlineData(ChatSubscriptionVoucherDiscountType.Percent, 15, null, 99_990, 14_998)] // 14,998.5: half goes to even
    [InlineData(ChatSubscriptionVoucherDiscountType.Percent, 50, 30_000, 99_000, 30_000)]
    [InlineData(ChatSubscriptionVoucherDiscountType.FixedAmount, 10_000, null, 99_000, 10_000)]
    [InlineData(ChatSubscriptionVoucherDiscountType.FixedAmount, 500_000, null, 99_000, 99_000)]
    public void The_discount_respects_its_cap_and_the_price(
        ChatSubscriptionVoucherDiscountType type, int value, int? cap, int price, int expected) =>
        Assert.Equal(expected, Voucher(type, value, cap).CalculateDiscount(price));

    [Fact]
    public void It_applies_within_its_dates_from_its_minimum_order_while_active()
    {
        var voucher = Voucher(ChatSubscriptionVoucherDiscountType.FixedAmount, 10_000, minimum: 50_000, starts: Now.AddDays(1), expires: Now.AddDays(3));

        Assert.False(voucher.CanApply(50_000, Now));
        Assert.True(voucher.CanApply(50_000, Now.AddDays(2)));
        Assert.False(voucher.CanApply(49_999, Now.AddDays(2)));
        Assert.False(voucher.CanApply(50_000, Now.AddDays(3)));

        voucher.SetActive(false, Now);
        Assert.False(voucher.CanApply(50_000, Now.AddDays(2)));
    }

    [Theory]
    [InlineData(ChatSubscriptionVoucherDiscountType.Percent, 91)]
    [InlineData(ChatSubscriptionVoucherDiscountType.Percent, 0)]
    [InlineData(ChatSubscriptionVoucherDiscountType.FixedAmount, -1)]
    public void An_impossible_discount_is_refused(ChatSubscriptionVoucherDiscountType type, int value) =>
        Assert.Throws<DomainException>(() => Voucher(type, value));

    private static ChatSubscriptionVoucherDomain Voucher(
        ChatSubscriptionVoucherDiscountType type,
        decimal value,
        int? cap = null,
        decimal minimum = 0,
        DateTime? starts = null,
        DateTime? expires = null) =>
        ChatSubscriptionVoucherDomain.Create("code", "Name", null, type, value, cap, minimum, null, starts, expires, true, Guid.NewGuid());
}
