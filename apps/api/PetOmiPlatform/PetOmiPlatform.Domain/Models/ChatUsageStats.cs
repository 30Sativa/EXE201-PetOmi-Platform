namespace PetOmiPlatform.Domain.Models;

public class ChatUsageStats
{
    public int UserMessages { get; set; }
    public int AiResponses { get; set; }
    public int TotalTokens { get; set; }
}
