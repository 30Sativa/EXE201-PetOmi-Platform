using MediatR;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Response;
using PetOmiPlatform.Application.Features.Appointment.Mappers;
using PetOmiPlatform.Application.Features.Clinic.Authorization;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Appointment.Handler
{
    public class GetClinicAppointmentsQueryHandler
        : IRequestHandler<Query.GetClinicAppointmentsQuery, PagedData<AppointmentListItemResponse>>
    {
        private readonly IAppointmentRepository _appointmentRepository;
        private readonly IVetClinicRepository _vetClinicRepository;

        public GetClinicAppointmentsQueryHandler(
            IAppointmentRepository appointmentRepository,
            IVetClinicRepository vetClinicRepository)
        {
            _appointmentRepository = appointmentRepository;
            _vetClinicRepository = vetClinicRepository;
        }

        public async Task<PagedData<AppointmentListItemResponse>> Handle(
            Query.GetClinicAppointmentsQuery request, CancellationToken cancellationToken)
        {
            var staff = await _vetClinicRepository.GetByUserIdAndClinicIdAsync(
                request.RequestUserId,
                request.ClinicId);
            ClinicRoleGuard.RequireActiveStaff(staff);

            var items = await _appointmentRepository.GetByClinicAsync(
                request.ClinicId, request.Status, request.Date, request.Search, request.Page, request.PageSize);

            var total = await _appointmentRepository.CountByClinicAsync(
                request.ClinicId, request.Status, request.Date, request.Search);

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
