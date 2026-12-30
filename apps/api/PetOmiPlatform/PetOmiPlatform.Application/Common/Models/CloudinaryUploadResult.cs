namespace PetOmiPlatform.Application.Common.Models
{
    public class CloudinaryUploadResult
    {
        public string SecureUrl { get; set; } = null!;
        public string PublicId { get; set; } = null!;
        public long FileSizeBytes { get; set; }
        public string Format { get; set; } = null!;
        public int Width { get; set; }
        public int Height { get; set; }
    }
}
