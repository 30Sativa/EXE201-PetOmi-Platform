namespace PetOmiPlatform.Application.Features.Admin.Services.UserBehavior;

/// <summary>A group of users with a similar habit, from the most to the least engaged.</summary>
public sealed record UserSegment(string Key, string Label, string Description)
{
    public static readonly UserSegment Champion = new("champion", "Gắn bó cao", "Dùng nhiều tính năng và hoạt động ít nhất 5 ngày.");
    public static readonly UserSegment Returning = new("returning", "Đang quay lại", "Có hoạt động từ 2 ngày khác nhau.");
    public static readonly UserSegment Activated = new("activated", "Vừa kích hoạt", "Đã có pet và dùng tính năng cốt lõi.");
    public static readonly UserSegment Exploring = new("exploring", "Đang khám phá", "Có hoạt động nhưng chưa hình thành thói quen.");
    public static readonly UserSegment Dormant = new("dormant", "Chưa hoạt động", "Không có hành vi trong kỳ phân tích.");

    public static readonly IReadOnlyList<UserSegment> All = [Champion, Returning, Activated, Exploring, Dormant];

    public static UserSegment Of(int totalActions, int activeDays, int featuresUsed, bool hasPet, bool usedService)
    {
        if (totalActions == 0) return Dormant;
        if (activeDays >= 5 && featuresUsed >= 3) return Champion;
        if (activeDays >= 2) return Returning;
        if (hasPet && usedService) return Activated;
        return Exploring;
    }
}
