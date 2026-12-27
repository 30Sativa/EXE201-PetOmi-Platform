using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Clinic.Authorization;
using PetOmiPlatform.Application.Features.Invoice.Command;
using PetOmiPlatform.Application.Features.Invoice.DTOs.Response;
using PetOmiPlatform.Application.Features.Invoice.Mappers;
using PetOmiPlatform.Application.Features.Invoice.Services;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Invoice.Handler
{
    public class CreateInvoiceCommandHandler : IRequestHandler<CreateInvoiceCommand, InvoiceResponse>
    {
        private readonly IInvoiceRepository _invoiceRepository;
        private readonly IOrderRepository _orderRepository;
        private readonly InvoiceSourceLoader _sourceLoader;
        private readonly IVetClinicRepository _vetClinicRepository;
        private readonly IUnitOfWork _unitOfWork;

        public CreateInvoiceCommandHandler(
            IInvoiceRepository invoiceRepository,
            IOrderRepository orderRepository,
            InvoiceSourceLoader sourceLoader,
            IVetClinicRepository vetClinicRepository,
            IUnitOfWork unitOfWork)
        {
            _invoiceRepository = invoiceRepository;
            _orderRepository = orderRepository;
            _sourceLoader = sourceLoader;
            _vetClinicRepository = vetClinicRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<InvoiceResponse> Handle(CreateInvoiceCommand request, CancellationToken cancellationToken)
        {
            var staff = await _vetClinicRepository.GetByUserIdAndClinicIdAsync(request.StaffUserId, request.ClinicId);
            ClinicRoleGuard.RequireInvoiceWriter(staff);

            var appointment = await _sourceLoader.LoadAppointmentAsync(request.ClinicId, request.Payload.AppointmentId);
            var order = await _sourceLoader.LoadOrderAsync(request.ClinicId, request.Payload.OrderId);
            if (appointment == null && order == null)
                throw new ValidationException("InvoiceSource", "Hóa đơn phải có AppointmentId, OrderId hoặc cả hai.");

            InvoiceSource? source = null;
            if (!string.IsNullOrWhiteSpace(request.Payload.InvoiceSource))
            {
                if (!Enum.TryParse<InvoiceSource>(request.Payload.InvoiceSource, true, out var parsedSource))
                    throw new ValidationException("InvoiceSource", $"Nguồn hóa đơn không hợp lệ: {request.Payload.InvoiceSource}");
                source = parsedSource;
            }

            var invoice = InvoiceDomain.Create(
                appointmentId: appointment?.Id,
                clinicId: request.ClinicId,
                totalAmount: request.Payload.TotalAmount,
                discountAmount: request.Payload.DiscountAmount,
                examinationId: request.Payload.ExaminationId,
                orderId: order?.Id,
                invoiceSource: source,
                notes: request.Payload.Notes);

            var items = request.Payload.Items.Select(i => InvoiceItemDomain.Create(
                invoiceId: invoice.Id,
                itemType: Enum.Parse<InvoiceItemType>(i.ItemType, ignoreCase: true),
                description: i.Description,
                quantity: i.Quantity,
                unitPrice: i.UnitPrice,
                serviceId: i.ServiceId,
                inventoryItemId: i.InventoryItemId,
                orderItemId: i.OrderItemId,
                prescriptionId: i.PrescriptionId)).ToList();

            order?.MarkInvoiced();

            await _invoiceRepository.AddAsync(invoice);
            await _invoiceRepository.AddItemsAsync(items);
            if (order != null)
                await _orderRepository.UpdateAsync(order);

            await _unitOfWork.SaveChangesAsync(cancellationToken);

            return invoice.ToResponse(items);
        }
    }
}
