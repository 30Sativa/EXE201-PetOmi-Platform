using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Domain.Interfaces.Repositories
{
    public interface IUserDeviceRepository
    {
        Task<UserDeviceDomain?> GetByFingerprintAsync(Guid userId, string fingerprint);
        Task AddAsync(UserDeviceDomain device);
        Task UpdateAsync(UserDeviceDomain device);
    }
}
