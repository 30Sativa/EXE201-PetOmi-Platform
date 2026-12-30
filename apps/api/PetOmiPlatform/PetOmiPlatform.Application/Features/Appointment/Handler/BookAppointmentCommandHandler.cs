using MediatR;
using Microsoft.Extensions.Logging;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Appointment.Command;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Response;
using PetOmiPlatform.Application.Features.Appointment.Mappers;
using PetOmiPlatform.Application.Features.Appointment.Services;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Appointment.Handler
{
    public class BookAppointmentCommandHandler
        : IRequestHandler<BookAppointmentCommand, AppointmentResponse>
    {
        private readonly IAppointmentRepository _appointmentRepository;
        private readonly IClinicRepository _clinicRepository;
        private readonly AppointmentScheduling _scheduling;
        private readonly IPetRepository _petRepository;
        private readonly IPetAccessService _petAccessService;
        private readonly IReminderRepository _reminderRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IReminderAutoCreator _reminderAutoCreator;
        private readonly ILogger<BookAppointmentCommandHandler> _logger;

        public BookAppointmentCommandHandler(
            IAppointmentRepository appointmentRepository,
            IClinicRepository clinicRepository,
            AppointmentScheduling scheduling,
            IPetRepository petRepository,
            IPetAccessService petAccessService,
            IReminderRepository reminderRepository,
            IUnitOfWork unitOfWork,
            IReminderAutoCreator reminderAutoCreator,
            ILogger<BookAppointmentCommandHandler> logger)
        {
            _appointmentRepository = appointmentRepository;
            _clinicRepository = clinicRepository;
            _scheduling = scheduling;
            _petRepository = petRepository;
            _petAccessService = petAccessService;
            _reminderRepository = reminderRepository;
            _unitOfWork = unitOfWork;
            _reminderAutoCreator = reminderAutoCreator;
            _logger = logger;
        }

        public async Task<AppointmentResponse> Handle(
            BookAppointmentCommand command, CancellationToken cancellationToken)
        {
            var req = command.Request;

            if (!req.VetClinicId.HasValue)
                throw new ValidationException("VetClinicId", "Vui lòng chọn bác sĩ để đặt lịch.");

            var clinic = await _clinicRepository.GetByIdAsync(req.ClinicId)
                ?? throw new NotFoundException("Clinic", req.ClinicId);
            clinic.EnsureApproved();

            var pet = await _petRepository.GetByIdAsync(req.PetId)
                ?? throw new NotFoundException("Pet", req.PetId);
            pet.EnsureActive();
            await _petAccessService.EnsureCanWriteAsync(pet, command.OwnerUserId, cancellationToken);

            var service = await _scheduling.GetBookableServiceAsync(req.ClinicId, req.ServiceId);
            var durationMins = service?.DurationMins ?? AppointmentScheduling.DefaultDurationMins;

            int bufferMins = clinic.AppointmentBufferMins;
            int totalSlotMins = durationMins + bufferMins;
            var endTime = req.StartTime.AddMinutes(totalSlotMins);

            if (!Enum.TryParse<AppointmentType>(req.AppointmentType, true, out var apptType))
                throw new ValidationException("AppointmentType", $"Loại lịch hẹn không hợp lệ: {req.AppointmentType}");

            var doctor = await _scheduling.GetActiveDoctorAsync(req.ClinicId, req.VetClinicId.Value);
            await _scheduling.EnsureDoctorIsFreeAsync(
                doctor, req.AppointmentDate, req.StartTime, endTime,
                "Bác sĩ đã có lịch hẹn trong khung giờ này tại một phòng khám khác.");

            var appointment = AppointmentDomain.Book(
                clinicId: req.ClinicId,
                petId: req.PetId,
                bookedByUserId: command.OwnerUserId,
                appointmentDate: req.AppointmentDate,
                startTime: req.StartTime,
                endTime: endTime,
                appointmentType: apptType,
                serviceId: req.ServiceId,
                notes: req.Notes);

            appointment.AssignDoctor(req.VetClinicId.Value);

            await _appointmentRepository.AddAsync(appointment);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            try
            {
                var reminders = await _reminderAutoCreator.CreateReminderFromAppointmentAsync(
                    appointment.Id, req.PetId, command.OwnerUserId,
                    req.AppointmentDate, pet.Name, cancellationToken);

                if (reminders.Count > 0)
                {
                    await _reminderRepository.AddRangeAsync(reminders);
                    await _unitOfWork.SaveChangesAsync(cancellationToken);
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Appointment {AppointmentId} was booked but reminder creation failed.", appointment.Id);
            }

            return appointment.ToResponse();
        }
    }
}
