using MediatR;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Features.Clinic.DTOs.Response;
using PetOmiPlatform.Application.Features.Clinic.Mappers;
using PetOmiPlatform.Application.Features.Clinic.Query;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Clinic.Handler
{
    public class GetClinicsByStatusQueryHandler
        : IRequestHandler<GetClinicsByStatusQuery, PagedData<ClinicListItemResponse>>
    {
        private readonly IClinicRepository _clinicRepository;

        public GetClinicsByStatusQueryHandler(IClinicRepository clinicRepository)
        {
            _clinicRepository = clinicRepository;
        }

        public async Task<PagedData<ClinicListItemResponse>> Handle(
            GetClinicsByStatusQuery request, CancellationToken cancellationToken)
        {
            var items = await _clinicRepository.GetByStatusAsync(
                request.Status, request.Page, request.PageSize);
            var total = await _clinicRepository.CountByStatusAsync(request.Status);

            var dtos = items.Select(c => c.ToListItem()).ToList();

            return new PagedData<ClinicListItemResponse>
            {
                Items = dtos,
                Meta = new PaginationMeta<ClinicListItemResponse>
                {
                    PageNumber = request.Page,
                    PageSize = request.PageSize,
                    TotalRecords = total
                }
            };
        }
    }
}
