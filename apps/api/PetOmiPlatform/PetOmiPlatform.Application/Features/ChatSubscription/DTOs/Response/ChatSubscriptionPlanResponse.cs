namespace PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

public class ChatSubscriptionPlanResponse
{
    public Guid PlanId { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public decimal PriceMonthly { get; set; }
    public int BillingCycleDays { get; set; }
    public int MonthlyMessageQuota { get; set; }
    public int? MonthlyTokenQuota { get; set; }
    public int PriorityLevel { get; set; }
    public bool DeepRagEnabled { get; set; }
    public bool ImageUploadEnabled { get; set; }
    public int MaxImageUploadsPerMonth { get; set; }
    public bool IsActive { get; set; }
    public int SortOrder { get; set; }
}
