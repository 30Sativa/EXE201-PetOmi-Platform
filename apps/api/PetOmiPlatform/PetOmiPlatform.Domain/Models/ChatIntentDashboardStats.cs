namespace PetOmiPlatform.Domain.Models;

public class ChatIntentDashboardStats
{
    public string Intent { get; set; } = string.Empty;
    public int Count { get; set; }
    public int RagCount { get; set; }
}
