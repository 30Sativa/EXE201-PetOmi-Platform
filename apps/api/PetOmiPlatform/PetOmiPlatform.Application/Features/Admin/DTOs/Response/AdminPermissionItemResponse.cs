namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public class AdminPermissionItemResponse
{
    public Guid PermissionId { get; set; }
    public string PermissionName { get; set; } = string.Empty;
    public string? Description { get; set; }
}
