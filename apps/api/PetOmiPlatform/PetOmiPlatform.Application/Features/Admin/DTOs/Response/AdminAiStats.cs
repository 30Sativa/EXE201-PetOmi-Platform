namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public class AdminAiStats
{
    public int TotalAiResponses { get; set; }
    public int AiResponsesLast7Days { get; set; }
    public int RagResponses { get; set; }
    public int RagResponsesLast7Days { get; set; }
    public decimal RagUsageRate { get; set; }
    public int FailedResponsesLast7Days { get; set; }
    public int ActiveConversationsLast7Days { get; set; }
    public decimal AverageChunksUsedLast7Days { get; set; }
    public int SourceBackedResponsesLast7Days { get; set; }
    public int TotalTokensLast7Days { get; set; }
}
