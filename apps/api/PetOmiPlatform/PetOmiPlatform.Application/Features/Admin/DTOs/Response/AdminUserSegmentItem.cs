namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public sealed class AdminUserSegmentItem
{
    public string Key { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int Users { get; set; }
    public decimal Percentage { get; set; }
}
