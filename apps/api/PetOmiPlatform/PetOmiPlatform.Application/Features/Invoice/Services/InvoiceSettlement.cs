using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Invoice.Services;

/// <summary>
/// What has to follow once an invoice is paid: sold items leave the stock, the order is closed and
/// a checked-in visit is completed.
/// </summary>
public sealed class InvoiceSettlement(
    IInvoiceRepository invoiceRepository,
    IInventoryRepository inventoryRepository,
    IOrderRepository orderRepository,
    IAppointmentRepository appointmentRepository)
{
    /// <remarks>
    /// Call once per invoice, in the transaction that marks it as paid. Read the invoice with
    /// <see cref="IInvoiceRepository.GetByIdForUpdateAsync"/>; otherwise two payments at once take the items twice.
    /// </remarks>
    public async Task ApplyAsync(InvoiceDomain invoice)
    {
        await TakeItemsFromStockAsync(invoice);
        await CloseOrderAsync(invoice);
        await CompleteAppointmentAsync(invoice);
    }

    private async Task TakeItemsFromStockAsync(InvoiceDomain invoice)
    {
        var invoiceItems = await invoiceRepository.GetItemsByInvoiceIdAsync(invoice.Id);
        foreach (var item in invoiceItems.Where(x => x.InventoryItemId.HasValue).OrderBy(x => x.InventoryItemId))
        {
            var inventory = await inventoryRepository.GetByIdForUpdateAsync(item.InventoryItemId!.Value)
                ?? throw new NotFoundException("InventoryItem", item.InventoryItemId.Value);
            if (inventory.ClinicId != invoice.ClinicId)
                throw new ForbiddenException("Hóa đơn có mặt hàng không thuộc phòng khám.");

            inventory.StockOut(item.Quantity);
            await inventoryRepository.UpdateAsync(inventory);
        }
    }

    private async Task CloseOrderAsync(InvoiceDomain invoice)
    {
        if (!invoice.OrderId.HasValue)
            return;

        var order = await orderRepository.GetByIdAsync(invoice.OrderId.Value)
            ?? throw new NotFoundException("Order", invoice.OrderId.Value);
        if (order.ClinicId != invoice.ClinicId)
            throw new ForbiddenException("Hóa đơn gắn với order không thuộc phòng khám.");

        order.MarkPaid();
        await orderRepository.UpdateAsync(order);
    }

    private async Task CompleteAppointmentAsync(InvoiceDomain invoice)
    {
        if (!invoice.AppointmentId.HasValue)
            return;

        var appointment = await appointmentRepository.GetByIdAsync(invoice.AppointmentId.Value)
            ?? throw new NotFoundException("Appointment", invoice.AppointmentId.Value);
        if (appointment.ClinicId != invoice.ClinicId)
            throw new ForbiddenException("Hóa đơn gắn với appointment không thuộc phòng khám.");

        if (appointment.Status == AppointmentStatus.CheckedIn)
        {
            appointment.Complete();
            await appointmentRepository.UpdateAsync(appointment);
        }
    }
}
