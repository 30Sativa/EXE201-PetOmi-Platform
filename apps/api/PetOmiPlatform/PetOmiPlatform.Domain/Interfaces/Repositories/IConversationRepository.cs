using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Domain.Interfaces.Repositories
{
    public interface IConversationRepository
    {
        Task<ConversationDomain?> GetByIdAsync(Guid conversationId);
        Task<List<ConversationDomain>> GetByUserIdAsync(Guid userId, int take = 50);
        Task AddAsync(ConversationDomain conversation);
        Task UpdateAsync(ConversationDomain conversation);
    }
}
