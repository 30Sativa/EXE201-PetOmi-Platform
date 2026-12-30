using MediatR;
using PetOmiPlatform.Application.Features.Reminder.DTOs.Response;
using PetOmiPlatform.Application.Features.Reminder.Mappers;
using PetOmiPlatform.Application.Features.Reminder.Query;

namespace PetOmiPlatform.Application.Features.Reminder.Handler
{
    public class GetUserRemindersQueryHandler : IRequestHandler<GetUserRemindersQuery, List<ReminderResponse>>
    {
        private readonly Domain.Interfaces.Repositories.IReminderRepository _reminderRepository;

        public GetUserRemindersQueryHandler(
            Domain.Interfaces.Repositories.IReminderRepository reminderRepository)
        {
            _reminderRepository = reminderRepository;
        }

        public async Task<List<ReminderResponse>> Handle(
            GetUserRemindersQuery query, CancellationToken ct)
        {
            var reminders = await _reminderRepository.GetByUserIdAsync(query.UserId);
            return reminders.Select(r => r.ToResponse()).ToList();
        }
    }
}
