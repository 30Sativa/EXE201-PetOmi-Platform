namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public class AdminDashboardResponse
{
    public AdminStatsSummary Summary { get; set; } = new();
    public AdminClinicStats ClinicStats { get; set; } = new();
    public AdminUserStats UserStats { get; set; } = new();
    public AdminAiStats AiStats { get; set; } = new();
    public List<ClinicTrendItem> ClinicTrend { get; set; } = new();
    public List<UserTrendItem> UserTrend { get; set; } = new();
    public List<AiIntentStatItem> AiIntentStats { get; set; } = new();
    public AdminUserDemographics UserDemographics { get; set; } = new();
}
