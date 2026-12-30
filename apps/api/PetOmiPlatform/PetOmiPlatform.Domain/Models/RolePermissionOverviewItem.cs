namespace PetOmiPlatform.Domain.Models;

public class RolePermissionOverviewItem
{
    public Guid PermissionId { get; set; }
    public string PermissionName { get; set; } = string.Empty;
    public string? Description { get; set; }
}
