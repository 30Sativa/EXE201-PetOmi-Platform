using PetOmiPlatform.Application.Features.Clinic.DTOs.Response;
using PetOmiPlatform.Domain.Entities;

namespace PetOmiPlatform.Application.Features.Clinic.Mappers
{
    public static class ClinicServiceResponseMapper
    {
        public static ClinicServiceResponse ToResponse(this ClinicServiceDomain service)
        {
            return new ClinicServiceResponse
            {
                ServiceId = service.Id,
                ServiceName = service.ServiceName,
                Description = service.Description,
                Price = service.Price,
                DurationMins = service.DurationMins,
                IsActive = service.IsActive
            };
        }
    }
}
