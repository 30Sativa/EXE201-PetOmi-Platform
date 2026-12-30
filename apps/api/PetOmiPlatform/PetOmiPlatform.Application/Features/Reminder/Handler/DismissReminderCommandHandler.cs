using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Reminder.Command;
using PetOmiPlatform.Application.Features.Reminder.DTOs.Response;
using PetOmiPlatform.Application.Features.Reminder.Mappers;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Reminder.Handler
{
    public class DismissReminderCommandHandler : IRequestHandler<DismissReminderCommand, ReminderResponse>
    {
        private readonly IReminderRepository _reminderRepository;
        private readonly IUnitOfWork _unitOfWork;

        public DismissReminderCommandHandler(
            IReminderRepository reminderRepository,
            IUnitOfWork unitOfWork)
        {
            _reminderRepository = reminderRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<ReminderResponse> Handle(DismissReminderCommand command, CancellationToken ct)
        {
            var reminder = await _reminderRepository.GetByIdAsync(command.ReminderId)
                ?? throw new NotFoundException("Reminder", command.ReminderId);

            if (reminder.UserId != command.UserId)
                throw new ForbiddenException("Bạn không có quyền thực hiện thao tác này.");

            reminder.Dismiss();
            await _reminderRepository.UpdateAsync(reminder);
            await _unitOfWork.SaveChangesAsync(ct);

            return reminder.ToResponse();
        }
    }
}
