namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public class AdminClinicStats
{
    public int Pending { get; set; }
    public int Approved { get; set; }
    public int Rejected { get; set; }
    public int Total { get; set; }
}
