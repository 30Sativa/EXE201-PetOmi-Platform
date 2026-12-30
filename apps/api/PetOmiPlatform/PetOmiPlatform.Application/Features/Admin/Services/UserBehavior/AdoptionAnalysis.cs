using PetOmiPlatform.Application.Features.Admin.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Admin.Services.UserBehavior;

/// <summary>How far users get with the product and which features they use.</summary>
public static class AdoptionAnalysis
{
    public static List<AdminBehaviorFunnelItem> AnalyzeFunnel(IReadOnlyCollection<AdminUserBehaviorItem> users)
    {
        var registered = users.Count;
        var petOwners = users.Count(user => user.HasPet);
        var activated = users.Count(user => user.HasPet && user.UsedServiceInRange);
        var returning = users.Count(user => user.HasPet && user.UsedServiceInRange && user.IsReturning);

        return new List<AdminBehaviorFunnelItem>
        {
            FunnelItem("registered", "Tài khoản chủ nuôi", "Đã đăng ký trước khi kỳ phân tích kết thúc.", registered, registered, registered),
            FunnelItem("pet", "Có hồ sơ thú cưng", "Đã tạo ít nhất một hồ sơ pet.", petOwners, registered, registered),
            FunnelItem("activated", "Dùng tính năng cốt lõi", "Có pet và đã dùng chat, ghi chú hoặc nhắc lịch trong kỳ.", activated, petOwners, petOwners),
            FunnelItem("returning", "Quay lại sử dụng", "Hoạt động từ hai ngày khác nhau trở lên.", returning, activated, activated)
        };
    }

    private static AdminBehaviorFunnelItem FunnelItem(
        string key,
        string label,
        string description,
        int users,
        int previousUsers,
        int denominator) => new()
    {
        Key = key,
        Label = label,
        Description = description,
        Users = users,
        DropOffUsers = Math.Max(0, previousUsers - users),
        ConversionRate = Rate.Percentage(users, denominator)
    };

    public static List<AdminFeatureAdoptionItem> AnalyzeFeatures(
        IReadOnlyCollection<AdminUserBehaviorItem> users,
        AdminUserBehaviorSummary summary)
    {
        var activeUsers = Math.Max(summary.ActiveUsers, 1);
        return
        [
            FeatureItem("pet", "Hồ sơ thú cưng", "Người dùng đang có ít nhất một pet.", users.Count(user => user.HasPet), summary.PetsCreated, users.Count),
            FeatureItem("chat", "Chat AI", "Người dùng đã gửi câu hỏi cho trợ lý AI.", users.Count(user => user.OwnerMessages > 0), summary.OwnerMessages, activeUsers),
            FeatureItem("medical", "Ghi chú sức khỏe", "Người dùng đã tạo ghi chú y tế cho pet.", users.Count(user => user.MedicalNotes > 0), summary.MedicalNotes, activeUsers),
            FeatureItem("reminder", "Nhắc lịch", "Người dùng đã tạo lịch nhắc chăm sóc.", users.Count(user => user.RemindersCreated > 0), summary.RemindersCreated, activeUsers)
        ];
    }

    private static AdminFeatureAdoptionItem FeatureItem(
        string key,
        string label,
        string description,
        int users,
        int events,
        int denominator) => new()
    {
        Key = key,
        Label = label,
        Description = description,
        Users = users,
        Events = events,
        AdoptionRate = Rate.Percentage(users, denominator)
    };
}
