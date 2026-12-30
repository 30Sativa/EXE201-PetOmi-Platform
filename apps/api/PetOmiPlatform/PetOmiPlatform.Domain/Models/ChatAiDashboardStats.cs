namespace PetOmiPlatform.Domain.Models;

public class ChatAiDashboardStats
{
    public int TotalAiResponses { get; set; }
    public int AiResponsesSince { get; set; }
    public int RagResponses { get; set; }
    public int RagResponsesSince { get; set; }
    public int FailedResponsesSince { get; set; }
    public int ActiveConversationsSince { get; set; }
    public decimal AverageChunksUsedSince { get; set; }
    public int SourceBackedResponsesSince { get; set; }
    public int TotalTokensSince { get; set; }
}
