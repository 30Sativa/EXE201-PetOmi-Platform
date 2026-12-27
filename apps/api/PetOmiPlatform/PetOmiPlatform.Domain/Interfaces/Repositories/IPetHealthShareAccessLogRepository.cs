using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Domain.Interfaces.Repositories
{
    public interface IPetHealthShareAccessLogRepository
    {
        Task AddAsync(PetHealthShareAccessLogDomain accessLog);
    }
}
