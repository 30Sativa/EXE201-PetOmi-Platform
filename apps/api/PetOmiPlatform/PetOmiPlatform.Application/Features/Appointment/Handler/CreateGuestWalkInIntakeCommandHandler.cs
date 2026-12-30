using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Appointment.Command;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Response;
using PetOmiPlatform.Application.Features.Appointment.Mappers;
using PetOmiPlatform.Application.Features.Appointment.Services;
using PetOmiPlatform.Application.Features.Clinic.Authorization;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Appointment.Handler
{
    public class CreateGuestWalkInIntakeCommandHandler
        : IRequestHandler<CreateGuestWalkInIntakeCommand, GuestWalkInIntakeResponse>
    {
        private readonly IClinicRepository _clinicRepository;
        private readonly IVetClinicRepository _vetClinicRepository;
        private readonly IAppointmentRepository _appointmentRepository;
        private readonly AppointmentScheduling _scheduling;
        private readonly GuestPatientRegistrar _guestPatientRegistrar;
        private readonly IUnitOfWork _unitOfWork;

        public CreateGuestWalkInIntakeCommandHandler(
            IClinicRepository clinicRepository,
            IVetClinicRepository vetClinicRepository,
            IAppointmentRepository appointmentRepository,
            AppointmentScheduling scheduling,
            GuestPatientRegistrar guestPatientRegistrar,
            IUnitOfWork unitOfWork)
        {
            _clinicRepository = clinicRepository;
            _vetClinicRepository = vetClinicRepository;
            _appointmentRepository = appointmentRepository;
            _scheduling = scheduling;
            _guestPatientRegistrar = guestPatientRegistrar;
            _unitOfWork = unitOfWork;
        }

        public async Task<GuestWalkInIntakeResponse> Handle(
            CreateGuestWalkInIntakeCommand command,
            CancellationToken cancellationToken)
        {
            var req = command.Request;

            var clinic = await _clinicRepository.GetByIdAsync(req.ClinicId)
                ?? throw new NotFoundException("Clinic", req.ClinicId);
            clinic.EnsureApproved();

            var staff = await _vetClinicRepository.GetByUserIdAndClinicIdAsync(command.StaffUserId, req.ClinicId);
            ClinicRoleGuard.RequireActiveStaff(staff);

            if (!Enum.TryParse<AppointmentType>(req.AppointmentType, true, out var appointmentType))
                throw new ValidationException("AppointmentType", $"Loại lịch hẹn không hợp lệ: {req.AppointmentType}");

            await _scheduling.GetBookableServiceAsync(req.ClinicId, req.ServiceId);

            if (req.VetClinicId.HasValue)
            {
                var doctor = await _scheduling.GetActiveDoctorAsync(
                    req.ClinicId, req.VetClinicId.Value,
                    "VetClinicId không thuộc phòng khám hoặc đã ngừng hoạt động.");
                await _scheduling.EnsureDoctorIsFreeAsync(
                    doctor, req.AppointmentDate, req.StartTime, req.EndTime,
                    "Bác sĩ đã có lịch trong khung giờ này.");
            }

            var guest = await _guestPatientRegistrar.RegisterAsync(req, emailPrefix: "guest");

            var appointment = AppointmentDomain.CreateWalkIn(
                clinicId: req.ClinicId,
                petId: guest.Pet.Id,
                staffUserId: command.StaffUserId,
                appointmentDate: req.AppointmentDate,
                startTime: req.StartTime,
                endTime: req.EndTime,
                appointmentType: appointmentType,
                vetClinicId: req.VetClinicId,
                serviceId: req.ServiceId,
                notes: req.Notes);

            await _appointmentRepository.AddAsync(appointment);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            return new GuestWalkInIntakeResponse
            {
                TemporaryOwnerUserId = guest.Owner.Id,
                TemporaryOwnerEmail = guest.Owner.Email.Value,
                PetId = guest.Pet.Id,
                AppointmentId = appointment.Id,
                Appointment = appointment.ToResponse()
            };
        }
    }
}
