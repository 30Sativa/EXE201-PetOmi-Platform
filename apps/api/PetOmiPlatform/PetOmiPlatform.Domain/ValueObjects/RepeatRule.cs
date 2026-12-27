using System.Text.Json;
using System.Text.Json.Serialization;
using PetOmiPlatform.Domain.Common.Enums;

namespace PetOmiPlatform.Domain.ValueObjects;

/// <summary>How often a reminder comes back. Reminders store it as JSON, for example {"Type":"Weekly","Interval":2}.</summary>
public sealed record RepeatRule
{
    [JsonConverter(typeof(JsonStringEnumConverter))]
    public RepeatType Type { get; init; }

    public int Interval { get; init; } = 1;

    /// <exception cref="JsonException">The text is not a rule.</exception>
    public static RepeatRule? Parse(string? json) =>
        string.IsNullOrWhiteSpace(json) ? null : JsonSerializer.Deserialize<RepeatRule>(json);

    /// <summary>The first repetition after <paramref name="utcNow"/>, or null when the rule does not repeat.</summary>
    public DateTime? NextAfter(DateTime remindAt, DateTime utcNow)
    {
        if (Type == RepeatType.None)
            return null;

        var interval = Math.Max(Interval, 1);
        var next = remindAt;
        do
        {
            next = Type switch
            {
                RepeatType.Daily => next.AddDays(interval),
                RepeatType.Weekly => next.AddDays(7 * interval),
                RepeatType.Monthly => next.AddMonths(interval),
                _ => throw new InvalidOperationException($"Unknown repeat type: {Type}.")
            };
        }
        while (next <= utcNow);

        return next;
    }
}
