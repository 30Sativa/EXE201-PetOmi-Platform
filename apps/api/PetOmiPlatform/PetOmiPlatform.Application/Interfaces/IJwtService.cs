using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Interfaces
{
    public interface IJwtService
    {
        // Token dùng khi user switch role hoặc clinic - ActiveRole và ActiveClinicId được cung cấp
        string GenerateTokenWithRole(UserDomain user, string activeRole, Guid? activeClinicId = null);

    }
}
