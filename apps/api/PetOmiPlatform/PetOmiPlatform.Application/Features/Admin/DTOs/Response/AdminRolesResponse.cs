namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public class AdminRolesResponse
{
    public AdminRoleStatsResponse Stats { get; set; } = new();
    public List<AdminRoleItemResponse> GlobalRoles { get; set; } = new();
    public List<AdminRoleItemResponse> ClinicRoles { get; set; } = new();
}
