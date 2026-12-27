using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Pet.DTOs.Response;
using PetOmiPlatform.Application.Features.Pet.Mappers;
using PetOmiPlatform.Application.Features.Pet.Query;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Pet.Handler
{
    public class GetPetByIdQueryHandler : IRequestHandler<GetPetByIdQuery, PetResponse>
    {
        private readonly IPetRepository _petRepository;
        private readonly IPetAccessService _accessService;

        public GetPetByIdQueryHandler(
            IPetRepository petRepository,
            IPetAccessService accessService)
        {
            _petRepository = petRepository;
            _accessService = accessService;
        }

        public async Task<PetResponse> Handle(GetPetByIdQuery query, CancellationToken cancellationToken)
        {
            var pet = await _petRepository.GetByIdAsync(query.PetId)
                ?? throw new NotFoundException("Không tìm thấy hồ sơ thú cưng.");

            await _accessService.EnsureCanReadAsync(pet, query.UserId, cancellationToken);

            return pet.ToResponse();
        }
    }
}
