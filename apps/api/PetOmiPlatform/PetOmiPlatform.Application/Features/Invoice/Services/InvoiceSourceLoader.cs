using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Invoice.Services;

/// <summary>Loads the visit and the order an invoice is made for. Each can have only one active invoice.</summary>
public sealed class InvoiceSourceLoader(
    IAppointmentRepository appointmentRepository,
    IOrderRepository orderRepository,
    IInvoiceRepository invoiceRepository)
{
    public async Task<AppointmentDomain?> LoadAppointmentAsync(Guid clinicId, Guid? appointmentId)
    {
        if (!appointmentId.HasValue)
            return null;

        var appointment = await appointmentRepository.GetByIdAsync(appointmentId.Value)
            ?? throw new NotFoundException("Appointment", appointmentId.Value);

        if (appointment.ClinicId != clinicId)
            throw new ForbiddenException("Không có quyền tạo hóa đơn cho lịch hẹn này.");

        if (await invoiceRepository.HasActiveInvoiceAsync(appointment.Id))
            throw new ConflictException("Lịch hẹn này đã có hóa đơn active.");

        return appointment;
    }

    public async Task<OrderDomain?> LoadOrderAsync(Guid clinicId, Guid? orderId)
    {
        if (!orderId.HasValue)
            return null;

        var order = await orderRepository.GetByIdAsync(orderId.Value)
            ?? throw new NotFoundException("Order", orderId.Value);

        if (order.ClinicId != clinicId)
            throw new ForbiddenException("Không có quyền tạo hóa đơn cho đơn hàng này.");

        if (await invoiceRepository.HasActiveOrderInvoiceAsync(order.Id))
            throw new ConflictException("Đơn hàng này đã có hóa đơn active.");

        return order;
    }
}
