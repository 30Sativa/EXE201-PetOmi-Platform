using MediatR;
using PetOmiPlatform.Application.Features.Clinic.Authorization;
using PetOmiPlatform.Application.Features.Clinic.Command;
using PetOmiPlatform.Application.Features.Clinic.DTOs.Response;
using PetOmiPlatform.Application.Features.Clinic.Mappers;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Clinic.Handler
{
    public class AddClinicServiceCommandHandler : IRequestHandler<AddClinicServiceCommand, ClinicServiceResponse>
    {
        private readonly IClinicRepository _clinicRepository;
        private readonly IClinicServiceRepository _serviceRepository;
        private readonly IUnitOfWork _unitOfWork;

        public AddClinicServiceCommandHandler(
            IClinicRepository clinicRepository,
            IClinicServiceRepository serviceRepository,
            IUnitOfWork unitOfWork)
        {
            _clinicRepository = clinicRepository;
            _serviceRepository = serviceRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<ClinicServiceResponse> Handle(AddClinicServiceCommand command, CancellationToken cancellationToken)
        {
            // 1. Kiểm tra user là owner của clinic này
            var ownClinic = await _clinicRepository.GetByOwnerUserIdAsync(command.UserId);
            var myClinic = ClinicRoleGuard.RequireOwnClinic(ownClinic, command.ClinicId);

            // Clinic phải Approved mới được thêm dịch vụ
            myClinic.EnsureApproved();

            // 2. Tạo service domain — validate bên trong domain
            var service = ClinicServiceDomain.Create(
                clinicId: command.ClinicId,
                serviceName: command.Request.ServiceName,
                description: command.Request.Description,
                price: command.Request.Price,
                durationMins: command.Request.DurationMins
            );

            // 3. Persist
            await _serviceRepository.AddAsync(service);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            return service.ToResponse();
        }
    }
}
