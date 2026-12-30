using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Clinic.Authorization;
using PetOmiPlatform.Application.Features.Clinic.Command;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Clinic.Handler
{
    public class DeleteDoctorScheduleCommandHandler
        : IRequestHandler<DeleteDoctorScheduleCommand, Unit>
    {
        private readonly IClinicRepository _clinicRepo;
        private readonly IDoctorScheduleRepository _scheduleRepo;
        private readonly IVetClinicRepository _vetClinicRepo;
        private readonly IUnitOfWork _uow;

        public DeleteDoctorScheduleCommandHandler(
            IClinicRepository clinicRepo,
            IDoctorScheduleRepository scheduleRepo,
            IVetClinicRepository vetClinicRepo,
            IUnitOfWork uow)
        {
            _clinicRepo = clinicRepo;
            _scheduleRepo = scheduleRepo;
            _vetClinicRepo = vetClinicRepo;
            _uow = uow;
        }

        public async Task<Unit> Handle(
            DeleteDoctorScheduleCommand command, CancellationToken cancellationToken)
        {
            var ownClinic = await _clinicRepo.GetByOwnerUserIdAsync(command.UserId);
            ClinicRoleGuard.RequireOwnClinic(ownClinic, command.ClinicId);

            var schedule = await _scheduleRepo.GetByIdAsync(command.ScheduleId)
                ?? throw new NotFoundException("Không tìm thấy lịch làm việc.");

            var vetClinic = await _vetClinicRepo.GetByVetClinicIdAsync(schedule.VetClinicId);
            if (vetClinic == null || vetClinic.ClinicId != command.ClinicId)
                throw new ForbiddenException("Lịch làm việc này không thuộc phòng khám của bạn.");

            schedule.Deactivate();
            await _scheduleRepo.UpdateAsync(schedule);
            await _uow.SaveChangesAsync(cancellationToken);

            return Unit.Value;
        }
    }
}
