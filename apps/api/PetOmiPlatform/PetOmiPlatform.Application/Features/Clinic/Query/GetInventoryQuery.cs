using MediatR;
using PetOmiPlatform.Application.Features.Clinic.DTOs.Response;

namespace PetOmiPlatform.Application.Features.Clinic.Query
{
    public record GetInventoryQuery(Guid RequestUserId, Guid ClinicId) : IRequest<IEnumerable<InventoryItemResponse>>;
}
