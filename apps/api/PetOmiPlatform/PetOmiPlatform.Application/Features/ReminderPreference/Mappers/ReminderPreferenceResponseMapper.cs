using PetOmiPlatform.Application.Features.ReminderPreference.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.ReminderPreference.Mappers
{
    public static class ReminderPreferenceResponseMapper
    {
        public static ReminderPreferenceResponse ToResponse(this ReminderPreferenceDomain preference)
        {
            return new ReminderPreferenceResponse
            {
                PreferenceId = preference.Id,
                UserId = preference.UserId,
                ReminderType = preference.ReminderType.ToString(),
                IsEnabled = preference.IsEnabled,
                RemindBeforeMinutes = preference.RemindBeforeMinutes,
                Channel = preference.Channel,
                CreatedAt = preference.CreatedAt,
                UpdatedAt = preference.UpdatedAt
            };
        }
    }
}
