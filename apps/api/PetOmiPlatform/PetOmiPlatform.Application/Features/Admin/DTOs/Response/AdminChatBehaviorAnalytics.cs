namespace PetOmiPlatform.Application.Features.Admin.DTOs.Response;

public sealed class AdminChatBehaviorAnalytics
{
    public int TotalQuestions { get; set; }
    public int UniqueChatUsers { get; set; }
    public decimal QuestionsPerChatUser { get; set; }
    public decimal QuestionsPerConversation { get; set; }
    public List<AdminChatTopicItem> TopTopics { get; set; } = new();
    public List<AdminTopQuestionItem> TopQuestions { get; set; } = new();
    public List<AdminTopChatUserItem> TopUsers { get; set; } = new();
}
