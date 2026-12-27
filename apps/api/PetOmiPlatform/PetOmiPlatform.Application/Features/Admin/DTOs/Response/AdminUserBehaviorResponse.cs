namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public sealed class AdminUserBehaviorResponse
{
    public string DatasetLabel { get; set; } = string.Empty;
    public string DataOrigin { get; set; } = string.Empty;
    public string FromDate { get; set; } = string.Empty;
    public string ToDate { get; set; } = string.Empty;
    public DateTime GeneratedAt { get; set; }
    public AdminUserBehaviorSummary Summary { get; set; } = new();
    public AdminChatBehaviorAnalytics ChatAnalytics { get; set; } = new();
    public List<AdminBehaviorFunnelItem> Funnel { get; set; } = new();
    public List<AdminFeatureAdoptionItem> FeatureAdoption { get; set; } = new();
    public List<AdminUserSegmentItem> Segments { get; set; } = new();
    public List<AdminBehaviorInsightItem> Insights { get; set; } = new();
    public List<AdminUserBehaviorDailyItem> DailyActivity { get; set; } = new();
    public List<AdminUserBehaviorItem> Users { get; set; } = new();
}
