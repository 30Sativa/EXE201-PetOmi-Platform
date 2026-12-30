namespace PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

public class ChatSubscriptionUsageResponse
{
    public int UsedMessages { get; set; }
    public int RemainingMessages { get; set; }
    public int MonthlyMessageQuota { get; set; }
    public int? MonthlyTokenQuota { get; set; }
    public int UsedTokens { get; set; }
    public DateTime ResetAt { get; set; }
}
