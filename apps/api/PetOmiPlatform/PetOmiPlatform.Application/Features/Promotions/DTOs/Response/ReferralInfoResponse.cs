namespace PetOmiPlatform.Application.Features.Promotions.DTOs.Response;

public class ReferralInfoResponse
{
    public string ReferralCode { get; set; } = string.Empty;
    public int SuccessfulReferrals { get; set; }
    public int TotalBonusMessages { get; set; }
    public int BonusPerReferral { get; set; }
    public bool ReferralEnabled { get; set; }
}
