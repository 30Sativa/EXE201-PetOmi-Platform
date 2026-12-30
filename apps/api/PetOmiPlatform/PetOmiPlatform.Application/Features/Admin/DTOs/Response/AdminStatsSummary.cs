namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public class AdminStatsSummary
{
    public int TotalUsers { get; set; }
    public int TotalClinics { get; set; }
    public int TotalAppointments { get; set; }
    public int ActiveUsers { get; set; }
    public int InactiveUsers { get; set; }
    public decimal AverageTimeOnWebMinutes { get; set; }
}
