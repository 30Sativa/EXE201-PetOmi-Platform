namespace PetOmiPlatform.API.Common.Images;

/// <summary>What an uploaded image is for, which decides the folder it is stored in.</summary>
/// <param name="Name">What clients send as the image type.</param>
/// <param name="Folder">Where the image is stored.</param>
/// <param name="ResourceName">The id the folder belongs to; null when it belongs to the user.</param>
/// <param name="PendingFolder">Used while the resource does not exist yet; null when it must exist.</param>
public sealed record ImageKind(string Name, string Folder, string? ResourceName = null, string? PendingFolder = null)
{
    private const string Resource = "{resource}";
    private const string User = "{user}";

    public static readonly IReadOnlyList<ImageKind> All =
    [
        new("pet_photo", $"pets/{Resource}/photos", "petId"),
        new("pet_avatar", $"pets/{Resource}/avatar", "petId", $"pets/pending/{User}/avatar"),
        new("clinic_logo", $"clinics/{Resource}/logo", "clinicId", $"clinics/pending/{User}/logo"),
        new("clinic_license", $"clinics/{Resource}/license", "clinicId", $"clinics/pending/{User}/license"),
        new("inventory_item", $"clinics/{Resource}/inventory-items", "clinicId"),
        new("user_avatar", $"users/{User}/avatar"),
        new("medical_attachment", $"medical-records/{Resource}/attachments", "petId")
    ];

    public static ImageKind? Find(string name) =>
        All.FirstOrDefault(kind => kind.Name.Equals(name, StringComparison.OrdinalIgnoreCase));

    /// <summary>The folder for an upload, or null when the kind needs a resource id and none was given.</summary>
    public string? FolderFor(string? resourceId, Guid userId)
    {
        var isPending = ResourceName != null && string.IsNullOrWhiteSpace(resourceId);
        return (isPending ? PendingFolder : Folder)
            ?.Replace(User, userId.ToString())
            .Replace(Resource, resourceId);
    }
}
