using PetOmiPlatform.Application.Features.Pet.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.Pet.Mappers
{
    public static class PetPhotoResponseMapper
    {
        public static PetPhotoResponse ToResponse(this PetPhotoDomain photo)
        {
            return new PetPhotoResponse
            {
                PhotoId = photo.Id,
                PetId = photo.PetId,
                ImageUrl = photo.ImageUrl,
                CloudinaryPublicId = photo.CloudinaryPublicId,
                Caption = photo.Caption,
                IsAvatar = photo.IsAvatar,
                TakenAt = photo.TakenAt,
                CreatedAt = photo.CreatedAt
            };
        }
    }
}
