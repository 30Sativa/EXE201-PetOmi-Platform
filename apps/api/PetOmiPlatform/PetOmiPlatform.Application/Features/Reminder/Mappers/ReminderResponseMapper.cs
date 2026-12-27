using PetOmiPlatform.Application.Features.Reminder.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.Reminder.Mappers
{
    public static class ReminderResponseMapper
    {
        public static ReminderResponse ToResponse(this ReminderDomain reminder)
        {
            return new ReminderResponse
            {
                ReminderId = reminder.Id,
                UserId = reminder.UserId,
                PetId = reminder.PetId,
                ReminderType = reminder.ReminderType.ToString(),
                EntityType = reminder.EntityType,
                EntityId = reminder.EntityId,
                SourceType = reminder.SourceType.ToString(),
                CreatedByUserId = reminder.CreatedByUserId,
                Title = reminder.Title,
                Message = reminder.Message,
                RemindAt = reminder.RemindAt,
                Status = reminder.Status.ToString(),
                IsEnabled = reminder.IsEnabled,
                RepeatRule = reminder.RepeatRule,
                RepeatUntil = reminder.RepeatUntil,
                SentAt = reminder.SentAt,
                DismissedAt = reminder.DismissedAt,
                CreatedAt = reminder.CreatedAt,
                UpdatedAt = reminder.UpdatedAt
            };
        }
    }
}
