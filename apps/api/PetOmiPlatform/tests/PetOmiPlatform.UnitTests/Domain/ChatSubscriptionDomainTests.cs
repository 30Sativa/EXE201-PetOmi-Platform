using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.UnitTests.Domain;

public sealed class ChatSubscriptionDomainTests
{
    private static readonly DateTime Start = new(2026, 1, 1, 8, 0, 0, DateTimeKind.Utc);
    private static readonly Guid Plan = Guid.NewGuid();

    [Fact]
    public void Renewing_early_keeps_the_days_already_paid()
    {
        var subscription = ChatSubscriptionDomain.CreateOwnerAccount(Guid.NewGuid(), Plan, Start, 30);

        subscription.Renew(Plan, Start.AddDays(10), 30);

        Assert.Equal(Start, subscription.StartsAt);
        Assert.Equal(Start.AddDays(60), subscription.ExpiresAt);
    }

    [Fact]
    public void Renewing_late_starts_today()
    {
        var subscription = ChatSubscriptionDomain.CreateOwnerAccount(Guid.NewGuid(), Plan, Start, 30);
        var late = Start.AddDays(40);
        subscription.MarkExpired(late);
        Assert.False(subscription.IsUsableAt(late));

        subscription.Renew(Plan, late, 30);

        Assert.Equal(late, subscription.StartsAt);
        Assert.Equal(late.AddDays(30), subscription.ExpiresAt);
        Assert.True(subscription.IsUsableAt(late));
    }

    [Fact]
    public void It_ends_at_its_expiry_and_not_before()
    {
        var subscription = ChatSubscriptionDomain.CreateTrial(Guid.NewGuid(), Plan, Start, 7);

        subscription.MarkExpired(Start.AddDays(7).AddTicks(-1));
        Assert.Equal(ChatSubscriptionStatus.Active, subscription.Status);

        Assert.False(subscription.IsUsableAt(Start.AddDays(7)));
        subscription.MarkExpired(Start.AddDays(7));
        Assert.Equal(ChatSubscriptionStatus.Expired, subscription.Status);
    }
}
