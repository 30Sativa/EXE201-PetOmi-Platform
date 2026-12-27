using PetOmiPlatform.Application.Common.Models;

namespace PetOmiPlatform.Application.Interfaces;

/// <summary>
/// Doc cau hinh 3 uu dai Premium tu SystemSetting (category 'Promotion').
/// Admin chinh duoc qua trang Cai dat. Co default an toan neu chua cau hinh.
/// </summary>
public interface IPromotionSettingsService
{
    Task<PromotionSettings> GetAsync(CancellationToken cancellationToken = default);
}
