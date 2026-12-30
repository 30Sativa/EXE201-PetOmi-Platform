using PetOmiPlatform.Application.Features.Admin.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.Admin.Mappers
{
    public static class SystemSettingResponseMapper
    {
        public static SystemSettingResponse ToResponse(this SystemSettingDomain setting)
        {
            return new SystemSettingResponse
            {
                SettingKey = setting.SettingKey,
                SettingValue = setting.SettingValue,
                Category = setting.Category,
                Description = setting.Description,
                UpdatedAt = setting.UpdatedAt.ToString("o")
            };
        }
    }
}
