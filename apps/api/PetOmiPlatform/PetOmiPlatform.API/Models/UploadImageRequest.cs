namespace PetOmiPlatform.API.Models
{
    public record UploadImageRequest
    {
        public IFormFile File { get; set; } = null!;
        public string ImageType { get; set; } = string.Empty;
        public string? ResourceId { get; set; }
    }
}
