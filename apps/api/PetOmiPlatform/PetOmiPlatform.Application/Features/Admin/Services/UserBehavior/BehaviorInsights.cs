using PetOmiPlatform.Application.Features.Admin.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Admin.Services.UserBehavior;

/// <summary>Turns the numbers of the report into advice for the product team.</summary>
public static class BehaviorInsights
{
    public static List<AdminBehaviorInsightItem> Describe(
        AdminUserBehaviorSummary summary,
        IReadOnlyCollection<AdminFeatureAdoptionItem> features)
    {
        var insights = new List<AdminBehaviorInsightItem>();

        insights.Add(summary.ActivationRate < 50
            ? new AdminBehaviorInsightItem
            {
                Severity = "warning",
                Title = "Onboarding đang mất người dùng trước điểm kích hoạt",
                Description = $"Chỉ {summary.ActivationRate:0.#}% tài khoản vừa có pet vừa dùng một tính năng cốt lõi trong kỳ.",
                RecommendedAction = "Rút ngắn luồng tạo pet và đặt nút gợi ý chat AI / nhắc lịch ngay sau khi hoàn tất hồ sơ.",
                Metric = $"{summary.ActivatedUsers}/{summary.UsersInDataset} đã kích hoạt"
            }
            : new AdminBehaviorInsightItem
            {
                Severity = "positive",
                Title = "Tỷ lệ kích hoạt đang ở mức tốt",
                Description = $"{summary.ActivationRate:0.#}% tài khoản đã đi qua điểm giá trị cốt lõi của sản phẩm.",
                RecommendedAction = "Giữ luồng onboarding hiện tại và thử tối ưu bước đưa người dùng quay lại.",
                Metric = $"{summary.ActivatedUsers} người dùng đã kích hoạt"
            });

        var serviceFeatures = features.Where(feature => feature.Key != "pet").ToList();
        var weakestFeature = serviceFeatures.OrderBy(feature => feature.AdoptionRate).FirstOrDefault();
        if (weakestFeature != null)
        {
            insights.Add(new AdminBehaviorInsightItem
            {
                Severity = weakestFeature.AdoptionRate < 25 ? "warning" : "opportunity",
                Title = $"{weakestFeature.Label} là tính năng có tỷ lệ dùng thấp nhất",
                Description = $"{weakestFeature.Users} người dùng, tương đương {weakestFeature.AdoptionRate:0.#}% người dùng hoạt động, đã sử dụng tính năng này.",
                RecommendedAction = $"Đưa {weakestFeature.Label.ToLowerInvariant()} vào gợi ý hành động sau khi tạo pet và phỏng vấn nhóm chưa sử dụng để tìm điểm vướng.",
                Metric = $"{weakestFeature.Events} lượt sử dụng"
            });
        }

        insights.Add(summary.ReturnRate < 35
            ? new AdminBehaviorInsightItem
            {
                Severity = "warning",
                Title = "Tỷ lệ quay lại cần được ưu tiên",
                Description = $"{summary.ReturnRate:0.#}% người dùng hoạt động quay lại ở một ngày khác trong kỳ.",
                RecommendedAction = "Tạo reminder mẫu, thông báo có giá trị và nội dung follow-up sau lần dùng đầu tiên.",
                Metric = $"{summary.ReturningUsers}/{Math.Max(summary.ActiveUsers, 1)} quay lại"
            }
            : new AdminBehaviorInsightItem
            {
                Severity = "positive",
                Title = "Người dùng có tín hiệu hình thành thói quen",
                Description = $"{summary.ReturnRate:0.#}% người dùng hoạt động đã quay lại ít nhất một ngày khác.",
                RecommendedAction = "Phân tích nhóm gắn bó cao để nhân rộng hành trình và lời gợi ý hành động họ đang sử dụng.",
                Metric = $"{summary.ReturningUsers} người dùng quay lại"
            });

        if (summary.DormantUsers > 0)
        {
            insights.Add(new AdminBehaviorInsightItem
            {
                Severity = "opportunity",
                Title = "Có nhóm tài khoản chưa tạo ra hành vi",
                Description = $"{summary.DormantUsers} tài khoản không có session hoặc thao tác sản phẩm trong khoảng thời gian đã chọn.",
                RecommendedAction = "Tách nhóm theo đã/chưa có pet và gửi lời mời quay lại phù hợp với trạng thái onboarding.",
                Metric = $"{Rate.Percentage(summary.DormantUsers, summary.UsersInDataset):0.#}% chưa hoạt động"
            });
        }

        return insights.Take(4).ToList();
    }
}
