using PetOmiPlatform.Application.Features.Pet.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.Pet.Mappers
{
    public static class PetUserAccessResponseMapper
    {
        public static PetUserAccessResponse ToResponse(this PetUserAccessDomain access)
        {
            return new PetUserAccessResponse
            {
                PetUserAccessId = access.Id,
                PetId = access.PetId,
                UserId = access.UserId,
                AccessRole = access.AccessRole,
                GrantedByUserId = access.GrantedByUserId,
                ExpiresAt = access.ExpiresAt,
                IsExpired = access.IsExpired(),
                CreatedAt = access.CreatedAt
            };
        }
    }
}
