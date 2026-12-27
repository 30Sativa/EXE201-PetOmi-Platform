using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Domain.Interfaces.Repositories
{
    public interface IAppointmentRepository
    {
        Task AddAsync(AppointmentDomain appointment);
        Task<AppointmentDomain?> GetByIdAsync(Guid appointmentId);

        /// <summary>
        /// Reads an appointment in order to change it. Others who do the same wait until the transaction ends,
        /// so this has to be the first read of the appointment in a request.
        /// </summary>
        Task<AppointmentDomain?> GetByIdForUpdateAsync(Guid appointmentId);

        /// <summary>
        /// Makes everyone else who calls this for the same doctor wait until the transaction ends, so that
        /// the calendar cannot change between looking for a free time and using it.
        /// </summary>
        Task LockDoctorCalendarAsync(Guid vetProfileId);

        /// <summary>Clinic staff xem lịch hẹn của clinic, filter theo ngày và status.</summary>
        Task<IEnumerable<AppointmentDomain>> GetByClinicAsync(
            Guid clinicId,
            string? status,
            DateOnly? date,
            string? search,
            int page,
            int pageSize);

        Task<int> CountByClinicAsync(Guid clinicId, string? status, DateOnly? date, string? search);

        /// <summary>Owner xem lịch hẹn của pet/bản thân.</summary>
        Task<IEnumerable<AppointmentDomain>> GetByOwnerAsync(
            Guid ownerUserId,
            int page,
            int pageSize);

        Task<int> CountByOwnerAsync(Guid ownerUserId);

        /// <summary>
        /// Lấy lịch hẹn theo PetId (dùng cho Activity Feed).
        /// </summary>
        Task<IEnumerable<AppointmentDomain>> GetByPetIdAsync(Guid petId, int page, int pageSize);

        /// <summary>
        /// Kiểm tra bác sĩ có conflict ở bất kỳ clinic nào trong danh sách VetClinicIds.
        /// Dùng khi bác sĩ làm ở nhiều clinic.
        /// </summary>
        Task<bool> HasDoctorConflictAcrossClinicsAsync(
            List<Guid> allVetClinicIds,
            DateOnly date,
            TimeOnly startTime,
            TimeOnly endTime,
            Guid? excludeId = null);

        Task UpdateAsync(AppointmentDomain appointment);

        Task<int> CountAllAsync();
    }
}
