namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public sealed class AdminBehaviorInsightItem
{
    public string Severity { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string RecommendedAction { get; set; } = string.Empty;
    public string Metric { get; set; } = string.Empty;
}
