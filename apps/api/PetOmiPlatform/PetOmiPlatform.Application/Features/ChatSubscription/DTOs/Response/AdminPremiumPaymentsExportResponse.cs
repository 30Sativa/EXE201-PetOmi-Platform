using PetOmiPlatform.Domain.Models;

namespace PetOmiPlatform.Application.Features.ChatSubscription.DTOs.Response;

public class AdminPremiumPaymentsExportResponse
{
    public DateOnly? FromDate { get; set; }
    public DateOnly? ToDate { get; set; }
    public DateTime GeneratedAtUtc { get; set; }
    public List<AdminPremiumPaymentExportItem> Items { get; set; } = new();
}
