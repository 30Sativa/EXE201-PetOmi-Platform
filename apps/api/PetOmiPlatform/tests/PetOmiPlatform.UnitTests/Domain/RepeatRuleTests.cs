using System.Text.Json;
using PetOmiPlatform.Domain.ValueObjects;

namespace PetOmiPlatform.UnitTests.Domain;

public sealed class RepeatRuleTests
{
    private static readonly DateTime RemindAt = new(2026, 1, 31, 8, 0, 0, DateTimeKind.Utc);

    [Theory]
    [InlineData("""{"Type":"Daily"}""", "2026-01-31T08:00:00Z", "2026-02-01T08:00:00Z")]
    [InlineData("""{"Type":"Daily"}""", "2026-02-10T07:59:00Z", "2026-02-10T08:00:00Z")]
    [InlineData("""{"Type":"Daily","Interval":3}""", "2026-02-01T00:00:00Z", "2026-02-03T08:00:00Z")]
    [InlineData("""{"Type":"Daily","Interval":0}""", "2026-02-01T00:00:00Z", "2026-02-01T08:00:00Z")]
    [InlineData("""{"Type":"Weekly","Interval":2}""", "2026-02-01T00:00:00Z", "2026-02-14T08:00:00Z")]
    [InlineData("""{"Type":"Monthly"}""", "2026-02-01T00:00:00Z", "2026-02-28T08:00:00Z")]
    public void Next_repetition_is_the_first_one_in_the_future(string json, string now, string expected) =>
        Assert.Equal(Utc(expected), RepeatRule.Parse(json)!.NextAfter(RemindAt, Utc(now)));

    /// <summary>The second is what the web app sends today: names are case-sensitive, so the type is not recognised.</summary>
    [Theory]
    [InlineData("""{"Type":"None"}""")]
    [InlineData("""{"type":"Daily"}""")]
    [InlineData("{}")]
    public void A_rule_without_a_type_does_not_repeat(string json) =>
        Assert.Null(RepeatRule.Parse(json)!.NextAfter(RemindAt, RemindAt));

    [Theory]
    [InlineData(null)]
    [InlineData(" ")]
    public void No_text_is_no_rule(string? json) => Assert.Null(RepeatRule.Parse(json));

    [Fact]
    public void Other_text_is_an_error() => Assert.Throws<JsonException>(() => RepeatRule.Parse("every day"));

    private static DateTime Utc(string text) => DateTime.Parse(text).ToUniversalTime();
}
