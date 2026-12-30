using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Appointment.Command;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Response;
using PetOmiPlatform.Application.Features.Appointment.Mappers;
using PetOmiPlatform.Application.Features.Appointment.Services;
using PetOmiPlatform.Application.Features.Clinic.Authorization;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Appointment.Handler;

public class CreateEmergencyAppointmentCommandHandler
    : IRequestHandler<CreateEmergencyAppointmentCommand, AppointmentResponse>
{
    private readonly IClinicRepository _clinicRepository;
    private readonly AppointmentScheduling _scheduling;
    private readonly IAppointmentRepository _appointmentRepository;
    private readonly IVetClinicRepository _vetClinicRepository;
    private readonly IPetRepository _petRepository;
    private readonly IUnitOfWork _unitOfWork;

    public CreateEmergencyAppointmentCommandHandler(
        IClinicRepository clinicRepository,
        AppointmentScheduling scheduling,
        IAppointmentRepository appointmentRepository,
        IVetClinicRepository vetClinicRepository,
        IPetRepository petRepository,
        IUnitOfWork unitOfWork)
    {
        _clinicRepository = clinicRepository;
        _scheduling = scheduling;
        _appointmentRepository = appointmentRepository;
        _vetClinicRepository = vetClinicRepository;
        _petRepository = petRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task<AppointmentResponse> Handle(
        CreateEmergencyAppointmentCommand command, CancellationToken cancellationToken)
    {
        var req = command.Request;

        var clinic = await _clinicRepository.GetByIdAsync(req.ClinicId)
            ?? throw new NotFoundException("Clinic", req.ClinicId);
        clinic.EnsureApproved();

        var staff = await _vetClinicRepository.GetByUserIdAndClinicIdAsync(command.StaffUserId, req.ClinicId);
        ClinicRoleGuard.RequireActiveStaff(staff);

        var pet = await _petRepository.GetByIdAsync(req.PetId)
            ?? throw new NotFoundException("Pet", req.PetId);
        pet.EnsureActive();

        if (req.VetClinicId.HasValue)
        {
            var doctor = await _scheduling.GetActiveDoctorAsync(req.ClinicId, req.VetClinicId.Value);
            if (!req.ForceConflictOverride)
                await _scheduling.EnsureDoctorIsFreeAsync(
                    doctor, req.AppointmentDate, req.StartTime, req.EndTime,
                    "Bác sĩ đã có lịch trong khung giờ này. Nếu vẫn muốn tạo lịch cấp cứu, hãy đặt ForceConflictOverride = true.");
        }

        var service = await _scheduling.GetBookableServiceAsync(req.ClinicId, req.ServiceId);
        var durationMins = service?.DurationMins ?? AppointmentScheduling.DefaultDurationMins;

        var endTime = req.EndTime;
        if (endTime <= req.StartTime)
        {
            endTime = req.StartTime.AddMinutes(durationMins + clinic.AppointmentBufferMins);
        }

        var appointment = AppointmentDomain.CreateEmergency(
            clinicId: req.ClinicId,
            petId: req.PetId,
            staffUserId: command.StaffUserId,
            appointmentDate: req.AppointmentDate,
            startTime: req.StartTime,
            endTime: endTime,
            vetClinicId: req.VetClinicId,
            serviceId: req.ServiceId,
            notes: req.Notes);

        appointment.CheckIn(command.StaffUserId);

        await _appointmentRepository.AddAsync(appointment);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return appointment.ToResponse();
    }
}
