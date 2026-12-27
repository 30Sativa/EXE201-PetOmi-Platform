using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Models;

namespace PetOmiPlatform.Domain.Interfaces.Repositories
{
    public interface IDoctorScheduleRepository
    {
        Task AddAsync(DoctorScheduleDomain schedule);
        Task<DoctorScheduleDomain?> GetByIdAsync(Guid scheduleId);
        Task<IEnumerable<DoctorScheduleDomain>> GetByVetClinicIdAsync(Guid vetClinicId, bool activeOnly = true);

        /// <summary>Lấy lịch của tất cả bác sĩ trong clinic — dùng để hiển thị lịch tuần.</summary>
        Task<IEnumerable<DoctorScheduleDomain>> GetByClinicIdAsync(Guid clinicId, bool activeOnly = true);

        /// <summary>Lấy doctor schedule với thông tin bác sĩ (dùng tính available slots).</summary>
        Task<List<DoctorScheduleWithDoctorDto>> GetByClinicAndDayWithDoctorAsync(Guid clinicId, int dayOfWeek, Guid? vetClinicId = null);

        Task UpdateAsync(DoctorScheduleDomain schedule);
    }
}
