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
    public class CreateWalkInAppointmentCommandHandler
        : IRequestHandler<CreateWalkInAppointmentCommand, AppointmentResponse>
    {
        private readonly IAppointmentRepository _appointmentRepository;
        private readonly IClinicRepository _clinicRepository;
        private readonly AppointmentScheduling _scheduling;
        private readonly IVetClinicRepository _vetClinicRepository;
        private readonly IPetRepository _petRepository;
        private readonly IUnitOfWork _unitOfWork;

        public CreateWalkInAppointmentCommandHandler(
            IAppointmentRepository appointmentRepository,
            IClinicRepository clinicRepository,
            AppointmentScheduling scheduling,
            IVetClinicRepository vetClinicRepository,
            IPetRepository petRepository,
            IUnitOfWork unitOfWork)
        {
            _appointmentRepository = appointmentRepository;
            _clinicRepository = clinicRepository;
            _scheduling = scheduling;
            _vetClinicRepository = vetClinicRepository;
            _petRepository = petRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<AppointmentResponse> Handle(
            CreateWalkInAppointmentCommand command, CancellationToken cancellationToken)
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

            await _scheduling.GetBookableServiceAsync(req.ClinicId, req.ServiceId);

            if (!Enum.TryParse<AppointmentType>(req.AppointmentType, true, out var apptType))
                throw new ValidationException("AppointmentType", $"Loại lịch hẹn không hợp lệ: {req.AppointmentType}");

            if (req.VetClinicId.HasValue)
            {
                var doctor = await _scheduling.GetActiveDoctorAsync(req.ClinicId, req.VetClinicId.Value);
                await _scheduling.EnsureDoctorIsFreeAsync(
                    doctor, req.AppointmentDate, req.StartTime, req.EndTime,
                    "Bác sĩ đã có lịch trong khung giờ này.");
            }

            var appointment = AppointmentDomain.CreateWalkIn(
                clinicId: req.ClinicId,
                petId: req.PetId,
                staffUserId: command.StaffUserId,
                appointmentDate: req.AppointmentDate,
                startTime: req.StartTime,
                endTime: req.EndTime,
                appointmentType: apptType,
                vetClinicId: req.VetClinicId,
                serviceId: req.ServiceId,
                notes: req.Notes);

            await _appointmentRepository.AddAsync(appointment);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            return appointment.ToResponse();
        }
    }
}
