using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Models;

namespace PetOmiPlatform.Domain.Interfaces.Repositories
{
    public interface IPetRepository
    {
        // Lấy pet theo ID (trả về null nếu không tồn tại hoặc đã xóa mềm)
        Task<PetDomain?> GetByIdAsync(Guid petId);

        // Lấy danh sách tất cả pet còn hoạt động của 1 owner
        Task<List<PetDomain>> GetByOwnerIdAsync(Guid ownerUserId);

        Task<List<ClinicPetSearchResult>> SearchByClinicAsync(Guid clinicId, string? search, int limit);

        Task<bool> PublicPetCodeExistsAsync(string publicPetCode);

        // Thêm pet mới
        Task AddAsync(PetDomain pet);

        // Cập nhật thông tin pet
        Task UpdateAsync(PetDomain pet);
    }
}
