namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public sealed class AdminBehaviorFunnelItem
{
    public string Key { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int Users { get; set; }
    public int DropOffUsers { get; set; }
    public decimal ConversionRate { get; set; }
}
