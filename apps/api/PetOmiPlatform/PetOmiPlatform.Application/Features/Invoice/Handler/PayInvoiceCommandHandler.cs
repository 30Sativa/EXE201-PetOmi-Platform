using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Clinic.Authorization;
using PetOmiPlatform.Application.Features.Invoice.Command;
using PetOmiPlatform.Application.Features.Invoice.Services;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Invoice.Handler
{
    public class PayInvoiceCommandHandler : IRequestHandler<PayInvoiceCommand, bool>
    {
        private readonly InvoiceSettlement _settlement;
        private readonly IInvoiceRepository _invoiceRepository;
        private readonly IVetClinicRepository _vetClinicRepository;
        private readonly IUnitOfWork _unitOfWork;

        public PayInvoiceCommandHandler(
            InvoiceSettlement settlement,
            IInvoiceRepository invoiceRepository,
            IVetClinicRepository vetClinicRepository,
            IUnitOfWork unitOfWork)
        {
            _settlement = settlement;
            _invoiceRepository = invoiceRepository;
            _vetClinicRepository = vetClinicRepository;
            _unitOfWork = unitOfWork;
        }

        public async Task<bool> Handle(PayInvoiceCommand request, CancellationToken cancellationToken)
        {
            var invoice = await _invoiceRepository.GetByIdForUpdateAsync(request.InvoiceId);
            if (invoice == null)
                throw new NotFoundException("Invoice", request.InvoiceId);

            if (invoice.ClinicId != request.ClinicId)
                throw new ForbiddenException("Không có quyền thanh toán hóa đơn này.");

            var staff = await _vetClinicRepository.GetByUserIdAndClinicIdAsync(request.StaffUserId, request.ClinicId);
            ClinicRoleGuard.RequireInvoiceWriter(staff);

            var paymentMethod = Enum.Parse<PaymentMethod>(request.Payload.PaymentMethod, ignoreCase: true);
            invoice.Pay(paymentMethod, request.Payload.PaidAmount);

            await _settlement.ApplyAsync(invoice);
            await _invoiceRepository.UpdateAsync(invoice);
            await _unitOfWork.SaveChangesAsync(cancellationToken);

            return true;
        }
    }
}
