using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Models;

namespace PetOmiPlatform.Domain.Interfaces.Repositories
{
    public interface IVetClinicRepository
    {
        Task DeactivateByClinicIdAsync(Guid clinicId);
        Task AddAsync(VetClinicDomain vetClinic);
        Task<bool> IsClinicOwnerAsync(Guid userId, Guid clinicId);
        Task<bool> ExistsAsync(Guid vetProfileId, Guid clinicId);
        Task<bool> IsClinicApprovedAsync(Guid clinicId);
        Task<VetClinicDomain?> GetByUserIdAndClinicIdAsync(Guid userId, Guid clinicId);
        Task<ClinicMembershipDto?> GetActiveMembershipByUserIdAsync(Guid userId, Guid? clinicId = null);
        Task<VetClinicDomain?> GetByVetClinicIdAsync(Guid vetClinicId);
        Task<VetClinicDomain?> GetActiveByVetClinicIdAndClinicIdAsync(Guid vetClinicId, Guid clinicId);
        Task<List<Guid>> GetAllVetClinicIdsAsync(Guid vetProfileId);
        Task UpdateAsync(VetClinicDomain vetClinic);

        /// <summary>Lay danh sach bac si active tai clinic (cho owner chon bac si khi dat lich).</summary>
        Task<List<ClinicDoctorDto>> GetClinicDoctorsAsync(Guid clinicId);
    }
}
