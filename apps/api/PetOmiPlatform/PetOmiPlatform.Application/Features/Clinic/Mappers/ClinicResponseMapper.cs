using PetOmiPlatform.Application.Features.Clinic.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.Clinic.Mappers
{
    public static class ClinicResponseMapper
    {
        public static ClinicListItemResponse ToListItem(this ClinicDomain clinic)
        {
            return new ClinicListItemResponse
            {
                ClinicId = clinic.Id,
                ClinicName = clinic.ClinicName,
                Address = clinic.Address,
                Phone = clinic.Phone,
                Email = clinic.Email,
                LicenseNumber = clinic.LicenseNumber,
                LicenseImageUrl = clinic.LicenseImageUrl,
                LicenseCloudinaryPublicId = clinic.LicenseCloudinaryPublicId,
                HasLicenseFile = !string.IsNullOrWhiteSpace(clinic.LicenseImageUrl),
                Status = clinic.Status.ToString(),
                RejectedReason = clinic.RejectedReason,
                CreatedAt = clinic.CreatedAt
            };
        }

        public static ReviewClinicResponse ToReviewResponse(this ClinicDomain clinic)
        {
            return new ReviewClinicResponse
            {
                ClinicId = clinic.Id,
                ClinicName = clinic.ClinicName,
                Status = clinic.Status.ToString(),
                RejectedReason = clinic.RejectedReason,
                ReviewedByAdminId = clinic.ReviewedByAdminId,
                UpdatedAt = clinic.UpdatedAt
            };
        }
    }
}
