using MediatR;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Response;
using PetOmiPlatform.Application.Features.Appointment.Mappers;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Appointment.Handler
{
    public class GetOwnerAppointmentsQueryHandler
        : IRequestHandler<Query.GetOwnerAppointmentsQuery, PagedData<AppointmentListItemResponse>>
    {
        private readonly IAppointmentRepository _appointmentRepository;

        public GetOwnerAppointmentsQueryHandler(IAppointmentRepository appointmentRepository)
            => _appointmentRepository = appointmentRepository;

        public async Task<PagedData<AppointmentListItemResponse>> Handle(
            Query.GetOwnerAppointmentsQuery request, CancellationToken cancellationToken)
        {
            var items = await _appointmentRepository.GetByOwnerAsync(
                request.OwnerUserId, request.Page, request.PageSize);

            var total = await _appointmentRepository.CountByOwnerAsync(request.OwnerUserId);

            return new PagedData<AppointmentListItemResponse>
            {
                Items = items.Select(d => d.ToListItem()).ToList(),
                Meta = new PaginationMeta<AppointmentListItemResponse>
                {
                    PageNumber = request.Page,
                    PageSize = request.PageSize,
                    TotalRecords = total
                }
            };
        }
    }
}
