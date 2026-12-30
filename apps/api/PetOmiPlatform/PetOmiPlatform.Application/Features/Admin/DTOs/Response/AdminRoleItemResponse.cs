namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public class AdminRoleItemResponse
{
    public Guid RoleId { get; set; }
    public string RoleName { get; set; } = string.Empty;
    public string Scope { get; set; } = string.Empty;
    public int AssignedCount { get; set; }
    public List<AdminPermissionItemResponse> Permissions { get; set; } = new();
}
