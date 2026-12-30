using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Appointment.Command;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Response;
using PetOmiPlatform.Application.Features.Appointment.Mappers;
using PetOmiPlatform.Application.Features.Appointment.Services;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Appointment.Handler
{
    public class RescheduleAppointmentCommandHandler
        : IRequestHandler<RescheduleAppointmentCommand, AppointmentResponse>
    {
        private readonly IAppointmentRepository _appointmentRepository;
        private readonly IVetClinicRepository _vetClinicRepository;
        private readonly AppointmentScheduling _scheduling;
        private readonly IUnitOfWork _unitOfWork;

        public RescheduleAppointmentCommandHandler(
            IAppointmentRepository appointmentRepository,
            IVetClinicRepository vetClinicRepository,
            AppointmentScheduling scheduling,
            IUnitOfWork unitOfWork)
        {
            _appointmentRepository = appointmentRepository;
            _vetClinicRepository = vetClinicRepository;
            _scheduling = scheduling;
            _unitOfWork = unitOfWork;
        }

        public async Task<AppointmentResponse> Handle(
            RescheduleAppointmentCommand command, CancellationToken cancellationToken)
        {
            var appointment = await _appointmentRepository.GetByIdForUpdateAsync(command.AppointmentId)
                ?? throw new NotFoundException("Appointment", command.AppointmentId);

            if (appointment.BookedByUserId != command.OwnerUserId)
                throw new ForbiddenException("Bạn không có quyền đổi lịch hẹn này.");

            var req = command.Request;

            if (appointment.VetClinicId.HasValue)
            {
                var doctor = await _vetClinicRepository.GetByVetClinicIdAsync(appointment.VetClinicId.Value)
                    ?? throw new NotFoundException("VetClinic", appointment.VetClinicId.Value);
                await _scheduling.EnsureDoctorIsFreeAsync(
                    doctor, req.NewDate, req.NewStartTime, req.NewEndTime,
                    "Bác sĩ đã có lịch trong khung giờ này. Vui lòng chọn giờ khác.",
                    excludeAppointmentId: appointment.Id);
            }

            appointment.Reschedule(req.NewDate, req.NewStartTime, req.NewEndTime);

            await _appointmentRepository.UpdateAsync(appointment);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            return appointment.ToResponse();
        }
    }
}
