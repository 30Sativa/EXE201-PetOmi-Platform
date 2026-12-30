using System.Collections.Concurrent;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Interfaces;

namespace PetOmiPlatform.IntegrationTests.Infrastructure;

public sealed class FakeCloudinaryService : ICloudinaryService
{
    public ConcurrentQueue<string> DeletedPublicIds { get; } = new();

    public Task<CloudinaryUploadResult> UploadAsync(
        Stream fileStream,
        string fileName,
        CloudinaryUploadOptions options,
        CancellationToken cancellationToken = default) =>
        Task.FromResult(new CloudinaryUploadResult
        {
            SecureUrl = $"https://cdn.test/{options.Folder}/{options.PublicId}",
            PublicId = $"{options.Folder}/{options.PublicId}",
            FileSizeBytes = fileStream.Length,
            Format = "png",
            Width = 1,
            Height = 1
        });

    public Task DeleteAsync(string publicId, CancellationToken cancellationToken = default)
    {
        DeletedPublicIds.Enqueue(publicId);
        return Task.CompletedTask;
    }
}
