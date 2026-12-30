namespace PetOmiPlatform.Application.Features.Admin.ReadModels;

public sealed class AdminUserDemographicsReadModel
{
    public List<AdminDemographicBucketReadModel> AgeGroups { get; init; } = new();
    public List<AdminDemographicBucketReadModel> Locations { get; init; } = new();
}
