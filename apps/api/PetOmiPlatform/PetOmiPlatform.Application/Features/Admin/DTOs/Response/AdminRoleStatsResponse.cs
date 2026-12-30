namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public class AdminRoleStatsResponse
{
    public int GlobalRoleCount { get; set; }
    public int ClinicRoleCount { get; set; }
    public int TotalPermissions { get; set; }
    public int AssignedGlobalUsers { get; set; }
    public int AssignedClinicStaff { get; set; }
}
