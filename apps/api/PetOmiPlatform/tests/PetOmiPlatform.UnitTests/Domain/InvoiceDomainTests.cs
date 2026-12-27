using PetOmiPlatform.Domain.Common.Enums;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Exceptions;

namespace PetOmiPlatform.UnitTests.Domain;

public sealed class InvoiceDomainTests
{
    private static readonly Guid Staff = Guid.NewGuid();

    [Fact]
    public void The_discount_is_taken_from_the_total()
    {
        var invoice = Invoice(total: 200_000, discount: 50_000);

        Assert.Equal(150_000, invoice.FinalAmount);
        Assert.Equal(InvoiceStatus.Unpaid, invoice.Status);
    }

    [Theory]
    [InlineData(100, -1)]
    [InlineData(100, 101)]
    public void An_impossible_discount_is_refused(int total, int discount) =>
        Assert.Throws<DomainException>(() => Invoice(total, discount));

    [Fact]
    public void It_is_paid_in_full_and_once()
    {
        var invoice = Invoice(total: 100, discount: 0);

        Assert.Throws<DomainException>(() => invoice.Pay(PaymentMethod.Cash, 99));
        invoice.Pay(PaymentMethod.Cash);

        Assert.Equal(InvoiceStatus.Paid, invoice.Status);
        Assert.Equal(100, invoice.PaidAmount);
        Assert.Throws<DomainException>(() => invoice.Pay(PaymentMethod.Cash));
    }

    [Fact]
    public void A_bank_transfer_pays_only_when_it_covers_the_amount_and_can_be_reported_twice()
    {
        var invoice = Invoice(total: 100, discount: 0);

        invoice.MarkPaidBySePay(99, DateTime.UtcNow);
        Assert.Equal(InvoiceStatus.Unpaid, invoice.Status);

        invoice.MarkPaidBySePay(120, DateTime.UtcNow);
        invoice.MarkPaidBySePay(500, DateTime.UtcNow);
        Assert.Equal(InvoiceStatus.Paid, invoice.Status);
        Assert.Equal(120, invoice.PaidAmount);
    }

    [Fact]
    public void Cancelling_a_paid_invoice_needs_a_reason_and_leaves_a_refund_to_confirm_once()
    {
        var invoice = Invoice(total: 100, discount: 0);
        invoice.Pay(PaymentMethod.Cash);

        Assert.Throws<DomainException>(() => invoice.Cancel(Staff, " "));
        invoice.Cancel(Staff, "Wrong customer");
        Assert.True(invoice.RequiresManualRefund);
        Assert.Throws<DomainException>(() => invoice.MarkPaidBySePay(100, DateTime.UtcNow));

        invoice.ConfirmManualRefund(Staff, "Returned in cash");
        Assert.False(invoice.RequiresManualRefund);
        Assert.Throws<DomainException>(() => invoice.ConfirmManualRefund(Staff, "Again"));
    }

    [Fact]
    public void Cancelling_an_unpaid_invoice_needs_neither()
    {
        var invoice = Invoice(total: 100, discount: 0);

        invoice.Cancel(Staff);

        Assert.False(invoice.RequiresManualRefund);
        Assert.Throws<DomainException>(() => invoice.Pay(PaymentMethod.Cash));
    }

    private static InvoiceDomain Invoice(decimal total, decimal discount) =>
        InvoiceDomain.Create(appointmentId: null, clinicId: Guid.NewGuid(), totalAmount: total, discountAmount: discount, orderId: Guid.NewGuid());
}
