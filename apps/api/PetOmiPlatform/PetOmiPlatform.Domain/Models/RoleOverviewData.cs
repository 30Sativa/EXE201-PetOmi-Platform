namespace PetOmiPlatform.Domain.Models;

public class RoleOverviewData
{
    public List<RoleOverviewItem> GlobalRoles { get; set; } = new();
    public List<RoleOverviewItem> ClinicRoles { get; set; } = new();
    public int TotalPermissions { get; set; }
    public int AssignedGlobalUsers { get; set; }
    public int AssignedClinicStaff { get; set; }
}
