using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Models;

namespace PetOmiPlatform.Domain.Interfaces.Repositories;

public interface IChatMessageRepository
{
    Task<ChatMessageDomain?> GetByIdAsync(Guid messageId);
    Task<(ConversationDomain? Conversation, List<ChatMessageDomain> Messages)?> GetConversationWithMessagesAsync(
        Guid conversationId, int skip = 0, int take = 50);
    Task<ChatAiDashboardStats> GetAiDashboardStatsAsync(DateTime fromUtc);
    Task<List<ChatIntentDashboardStats>> GetIntentDashboardStatsAsync(DateTime fromUtc, int take = 5);
    Task<ChatUsageStats> GetUsageAsync(Guid ownerUserId, Guid? petId, DateTime fromUtc, DateTime toUtc);
    Task<List<Guid>> GetUserIdsWithMessagesInRangeAsync(DateTime fromUtc, DateTime toUtc);
    Task AddAsync(ChatMessageDomain message);
    Task UpdateAsync(ChatMessageDomain message);
}
