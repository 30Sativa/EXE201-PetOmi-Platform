namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public class AdminAlertsResponse
{
    public List<AdminAlertItemResponse> Items { get; set; } = new();
    public AdminAlertStatsResponse Stats { get; set; } = new();
}
