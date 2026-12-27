namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public class AdminUserDemographics
{
    public List<DemographicBucketItem> AgeGroups { get; set; } = new();
    public List<DemographicBucketItem> Locations { get; set; } = new();
}
