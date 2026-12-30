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

namespace PetOmiPlatform.Application.Features.Appointment.Handler
{
    public class CreateGuestEmergencyIntakeCommandHandler
        : IRequestHandler<CreateGuestEmergencyIntakeCommand, GuestWalkInIntakeResponse>
    {
        private readonly IClinicRepository _clinicRepository;
        private readonly IVetClinicRepository _vetClinicRepository;
        private readonly IAppointmentRepository _appointmentRepository;
        private readonly AppointmentScheduling _scheduling;
        private readonly GuestPatientRegistrar _guestPatientRegistrar;
        private readonly IUnitOfWork _unitOfWork;

        public CreateGuestEmergencyIntakeCommandHandler(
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
            CreateGuestEmergencyIntakeCommand command,
            CancellationToken cancellationToken)
        {
            var req = command.Request;

            var clinic = await _clinicRepository.GetByIdAsync(req.ClinicId)
                ?? throw new NotFoundException("Clinic", req.ClinicId);
            clinic.EnsureApproved();

            var staff = await _vetClinicRepository.GetByUserIdAndClinicIdAsync(command.StaffUserId, req.ClinicId);
            ClinicRoleGuard.RequireActiveStaff(staff);

            await _scheduling.GetBookableServiceAsync(req.ClinicId, req.ServiceId);

            // An emergency is accepted even when the doctor's calendar is full.
            if (req.VetClinicId.HasValue)
                await _scheduling.GetActiveDoctorAsync(
                    req.ClinicId, req.VetClinicId.Value,
                    "VetClinicId không thuộc phòng khám hoặc đã ngừng hoạt động.");

            var guest = await _guestPatientRegistrar.RegisterAsync(req, emailPrefix: "emergency");

            var appointment = AppointmentDomain.CreateEmergency(
                clinicId: req.ClinicId,
                petId: guest.Pet.Id,
                staffUserId: command.StaffUserId,
                appointmentDate: req.AppointmentDate,
                startTime: req.StartTime,
                endTime: req.EndTime,
                vetClinicId: req.VetClinicId,
                serviceId: req.ServiceId,
                notes: req.Notes);
            appointment.CheckIn(command.StaffUserId);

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
