namespace PetOmiPlatform.Application.Features.Admin.ReadModels;

public sealed record AdminDemographicBucketReadModel(
    string Key,
    string Label,
    int Count);
