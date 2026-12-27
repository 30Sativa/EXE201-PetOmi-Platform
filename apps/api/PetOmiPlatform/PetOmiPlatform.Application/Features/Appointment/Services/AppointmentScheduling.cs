using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Appointment.Services;

/// <summary>
/// The rules shared by every way of putting an appointment on a doctor's calendar:
/// online booking, walk-in, emergency, guest intake and rescheduling.
/// </summary>
public sealed class AppointmentScheduling(
    IClinicServiceRepository serviceRepository,
    IVetClinicRepository vetClinicRepository,
    IAppointmentRepository appointmentRepository)
{
    public const int DefaultDurationMins = 30;

    /// <summary>Returns the chosen service, or null when the visit is booked without one.</summary>
    public async Task<ClinicServiceDomain?> GetBookableServiceAsync(Guid clinicId, Guid? serviceId)
    {
        if (!serviceId.HasValue)
            return null;

        var service = await serviceRepository.GetByIdAsync(serviceId.Value)
            ?? throw new NotFoundException("ClinicService", serviceId.Value);
        if (service.ClinicId != clinicId || !service.IsActive)
            throw new ValidationException("ServiceId", "Dịch vụ không thuộc phòng khám hoặc đã ngừng hoạt động.");

        return service;
    }

    public async Task<VetClinicDomain> GetActiveDoctorAsync(
        Guid clinicId,
        Guid vetClinicId,
        string notFoundMessage = "Bác sĩ không thuộc phòng khám hoặc đã ngừng hoạt động.")
    {
        return await vetClinicRepository.GetActiveByVetClinicIdAndClinicIdAsync(vetClinicId, clinicId)
            ?? throw new ValidationException("VetClinicId", notFoundMessage);
    }

    /// <summary>
    /// A doctor can work at several clinics, so every one of them is checked. The time stays free until the
    /// transaction ends, because other bookings for this doctor wait for it.
    /// </summary>
    public async Task EnsureDoctorIsFreeAsync(
        VetClinicDomain doctor,
        DateOnly date,
        TimeOnly startTime,
        TimeOnly endTime,
        string conflictMessage,
        Guid? excludeAppointmentId = null)
    {
        await appointmentRepository.LockDoctorCalendarAsync(doctor.VetProfileId);

        var vetClinicIds = await vetClinicRepository.GetAllVetClinicIdsAsync(doctor.VetProfileId);
        var hasConflict = await appointmentRepository.HasDoctorConflictAcrossClinicsAsync(
            vetClinicIds, date, startTime, endTime, excludeAppointmentId);
        if (hasConflict)
            throw new ConflictException(conflictMessage);
    }
}
