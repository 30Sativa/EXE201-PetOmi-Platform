namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public sealed class AdminChatTopicItem
{
    public string Intent { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public int Questions { get; set; }
    public int Users { get; set; }
    public decimal Percentage { get; set; }
}
