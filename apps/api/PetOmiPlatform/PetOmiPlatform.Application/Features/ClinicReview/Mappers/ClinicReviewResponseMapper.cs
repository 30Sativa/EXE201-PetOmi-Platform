using PetOmiPlatform.Application.Features.ClinicReview.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.ClinicReview.Mappers
{
    public static class ClinicReviewResponseMapper
    {
        public static ClinicReviewResponse ToResponse(this ClinicReviewDomain review)
        {
            return new ClinicReviewResponse
            {
                ReviewId = review.Id,
                ClinicId = review.ClinicId,
                OwnerUserId = review.OwnerUserId,
                AppointmentId = review.AppointmentId,
                Rating = review.Rating,
                ReviewContent = review.ReviewContent,
                Status = review.Status,
                CreatedAt = review.CreatedAt,
                UpdatedAt = review.UpdatedAt
            };
        }
    }
}
