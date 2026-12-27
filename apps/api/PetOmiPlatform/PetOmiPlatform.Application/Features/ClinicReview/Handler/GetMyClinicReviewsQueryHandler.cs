using MediatR;
using PetOmiPlatform.Application.Features.ClinicReview.DTOs.Response;
using PetOmiPlatform.Application.Features.ClinicReview.Mappers;
using PetOmiPlatform.Application.Features.ClinicReview.Query;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.ClinicReview.Handler
{
    public class GetMyClinicReviewsQueryHandler
        : IRequestHandler<GetMyClinicReviewsQuery, List<ClinicReviewResponse>>
    {
        private readonly IClinicReviewRepository _reviewRepository;

        public GetMyClinicReviewsQueryHandler(IClinicReviewRepository reviewRepository)
        {
            _reviewRepository = reviewRepository;
        }

        public async Task<List<ClinicReviewResponse>> Handle(
            GetMyClinicReviewsQuery query, CancellationToken cancellationToken)
        {
            var reviews = await _reviewRepository.GetByOwnerIdAsync(query.OwnerUserId);

            return reviews.Select(r => r.ToResponse()).ToList();
        }
    }
}
