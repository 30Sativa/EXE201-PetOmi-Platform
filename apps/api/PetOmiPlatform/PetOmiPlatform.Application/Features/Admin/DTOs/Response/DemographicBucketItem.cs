namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public class DemographicBucketItem
{
    public string Key { get; set; } = string.Empty;
    public string Label { get; set; } = string.Empty;
    public int Count { get; set; }
}
