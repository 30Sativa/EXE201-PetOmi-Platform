namespace PetOmiPlatform.Domain.Models;

public class RoleOverviewItem
{
    public Guid RoleId { get; set; }
    public string RoleName { get; set; } = string.Empty;
    public int AssignedCount { get; set; }
    public List<RolePermissionOverviewItem> Permissions { get; set; } = new();
}
