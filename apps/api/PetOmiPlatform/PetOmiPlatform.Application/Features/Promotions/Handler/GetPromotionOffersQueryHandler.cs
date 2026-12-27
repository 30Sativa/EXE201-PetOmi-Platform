using MediatR;
using PetOmiPlatform.Application.Features.Promotions.DTOs.Response;
using PetOmiPlatform.Application.Features.Promotions.Query;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Promotions.Handler;

public class GetPromotionOffersQueryHandler
    : IRequestHandler<GetPromotionOffersQuery, PromotionOffersResponse>
{
    private readonly IPromotionSettingsService _promotionSettings;
    private readonly IChatSubscriptionRepository _subscriptionRepository;
    private readonly IChatSubscriptionPaymentRepository _paymentRepository;
    private readonly IReferralRepository _referralRepository;

    public GetPromotionOffersQueryHandler(
        IPromotionSettingsService promotionSettings,
        IChatSubscriptionRepository subscriptionRepository,
        IChatSubscriptionPaymentRepository paymentRepository,
        IReferralRepository referralRepository)
    {
        _promotionSettings = promotionSettings;
        _subscriptionRepository = subscriptionRepository;
        _paymentRepository = paymentRepository;
        _referralRepository = referralRepository;
    }

    public async Task<PromotionOffersResponse> Handle(
        GetPromotionOffersQuery request,
        CancellationToken cancellationToken)
    {
        var promo = await _promotionSettings.GetAsync(cancellationToken);

        var trialUsed = await _subscriptionRepository.HasAnyTrialAsync(request.UserId);
        var paidCount = await _paymentRepository.CountPaidByOwnerAsync(request.UserId);
        var now = DateTime.UtcNow;
        var activeSubscription = await _subscriptionRepository.GetActiveByOwnerAsync(request.UserId, now);
        var latestSubscription = await _subscriptionRepository.GetLatestByOwnerAsync(request.UserId);
        var referralCode = await _referralRepository.GetOrCreateReferralCodeAsync(request.UserId);

        return new PromotionOffersResponse
        {
            TrialEnabled = promo.TrialEnabled,
            TrialDays = promo.TrialDays,
            TrialAlreadyUsed = trialUsed,
            TrialEligible = promo.TrialEnabled &&
                !trialUsed &&
                paidCount == 0 &&
                activeSubscription == null &&
                (latestSubscription == null || latestSubscription.IsTrial),

            EarlyBirdEnabled = promo.EarlyBirdEnabled,
            EarlyBirdDiscountPercent = promo.EarlyBirdDiscountPercent,
            EarlyBirdCycles = promo.EarlyBirdCycles,
            // Du dieu kien Early-bird neu so lan da thanh toan con trong so chu ky uu dai.
            EarlyBirdEligible = promo.EarlyBirdEnabled && paidCount < promo.EarlyBirdCycles,

            ReferralEnabled = promo.ReferralEnabled,
            ReferralBonusMessages = promo.ReferralBonusMessages,
            ReferralCode = referralCode,
        };
    }
}
