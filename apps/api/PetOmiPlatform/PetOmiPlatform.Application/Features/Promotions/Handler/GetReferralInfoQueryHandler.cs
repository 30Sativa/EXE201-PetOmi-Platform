using MediatR;
using PetOmiPlatform.Application.Features.Promotions.DTOs.Response;
using PetOmiPlatform.Application.Features.Promotions.Query;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Promotions.Handler;

public class GetReferralInfoQueryHandler
    : IRequestHandler<GetReferralInfoQuery, ReferralInfoResponse>
{
    private readonly IPromotionSettingsService _promotionSettings;
    private readonly IReferralRepository _referralRepository;

    public GetReferralInfoQueryHandler(
        IPromotionSettingsService promotionSettings,
        IReferralRepository referralRepository)
    {
        _promotionSettings = promotionSettings;
        _referralRepository = referralRepository;
    }

    public async Task<ReferralInfoResponse> Handle(
        GetReferralInfoQuery request,
        CancellationToken cancellationToken)
    {
        var promo = await _promotionSettings.GetAsync(cancellationToken);
        var code = await _referralRepository.GetOrCreateReferralCodeAsync(request.UserId);
        var count = await _referralRepository.GetSuccessfulReferralCountAsync(request.UserId);
        var totalBonus = await _referralRepository.GetTotalBonusMessagesAsync(request.UserId);

        return new ReferralInfoResponse
        {
            ReferralCode = code,
            SuccessfulReferrals = count,
            TotalBonusMessages = totalBonus,
            BonusPerReferral = promo.ReferralBonusMessages,
            ReferralEnabled = promo.ReferralEnabled,
        };
    }
}
