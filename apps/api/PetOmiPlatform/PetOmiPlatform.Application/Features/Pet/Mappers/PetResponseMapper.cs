using PetOmiPlatform.Application.Features.Pet.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.Pet.Mappers
{
    public static class PetResponseMapper
    {
        public static PetResponse ToResponse(this PetDomain pet)
        {
            return new PetResponse
            {
                PetId = pet.Id,
                OwnerUserId = pet.OwnerUserId,
                PublicPetCode = pet.PublicPetCode,
                Name = pet.Name,
                Species = pet.Species,
                Breed = pet.Breed,
                Gender = pet.Gender,
                DateOfBirth = pet.DateOfBirth,
                IsBirthDateEstimated = pet.IsBirthDateEstimated,
                AvatarUrl = pet.AvatarUrl,
                AvatarCloudinaryPublicId = pet.AvatarCloudinaryPublicId,
                CreatedAt = pet.CreatedAt,
                UpdatedAt = pet.UpdatedAt
            };
        }
    }
}
