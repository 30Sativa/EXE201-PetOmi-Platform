using PetOmiPlatform.Application.Features.Pet.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.Pet.Mappers
{
    public static class PetWeightLogResponseMapper
    {
        public static PetWeightLogResponse ToResponse(this PetWeightLogDomain log)
        {
            return new PetWeightLogResponse
            {
                WeightLogId = log.Id,
                PetId = log.PetId,
                WeightKg = log.WeightKg,
                MeasuredAt = log.MeasuredAt,
                Source = log.Source,
                Note = log.Note,
                CreatedAt = log.CreatedAt
            };
        }
    }
}
