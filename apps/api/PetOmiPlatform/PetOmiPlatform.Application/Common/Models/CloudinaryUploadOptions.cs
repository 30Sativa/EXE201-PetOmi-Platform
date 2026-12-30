namespace PetOmiPlatform.Application.Common.Models
{
    public class CloudinaryUploadOptions
    {
        public required string Folder { get; set; }
        public required string PublicId { get; set; }
        public bool IsRawFile { get; set; }
    }
}
