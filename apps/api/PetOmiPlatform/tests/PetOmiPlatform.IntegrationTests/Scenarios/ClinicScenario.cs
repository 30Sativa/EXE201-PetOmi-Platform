using System.Text.Json.Nodes;
using PetOmiPlatform.Application.Features.Invoice.Command;
using PetOmiPlatform.Application.Features.Invoice.DTOs.Request;
using PetOmiPlatform.IntegrationTests.Infrastructure;

namespace PetOmiPlatform.IntegrationTests.Scenarios;

public sealed class ClinicScenario(ApiFixture fixture) : ScenarioTest(fixture)
{
    private static readonly DateOnly VisitDate = Today.AddDays(7);

    private Actor _admin = null!;
    private Actor _clinicOwner = null!;
    private Actor _vet = null!;
    private Actor _petOwner = null!;
    private Actor _stranger = null!;
    private Guid _clinicId;
    private Guid _vetClinicId;
    private Guid _petId;

    [SqlFact]
    public async Task Clinic_is_approved_and_staffed()
    {
        await SignUpEveryoneAsync("a");

        Api.Note("Application and review");
        var clinic = await Api.PostAsync("/api/clinic", ClinicBody("PetCare A"), _clinicOwner.Token);
        _clinicId = Id(clinic, "clinicId");
        await Api.PostAsync("/api/clinic", ClinicBody("PetCare A"), _clinicOwner.Token);
        await Api.PostAsync("/api/clinic", new { clinicName = "" }, _stranger.Token);
        await Api.GetAsync("/api/admin/clinics?status=Pending", _admin.Token);
        await Api.GetAsync("/api/admin/clinics?status=Pending", _clinicOwner.Token);
        await Api.PostAsync($"/api/admin/clinics/{_clinicId}/reject", new { reason = "Blurry licence" }, _admin.Token);
        await Api.GetAsync("/api/clinic/my-clinic", _clinicOwner.Token);
        await Api.PatchAsync($"/api/clinic/{_clinicId}/resubmit", new { licenseNumber = "GP-2", licenseImageUrl = "https://cdn.test/l2.png", licenseCloudinaryPublicId = "licenses/2" }, _clinicOwner.Token);

        // Known defect, kept as recorded behaviour: rejecting deactivates the owner's staff record,
        // so the owner is no longer recognised and cannot resubmit. They have to apply again.
        _clinicId = Id(await Api.PostAsync("/api/clinic", ClinicBody("PetCare A2"), _clinicOwner.Token), "clinicId");
        await Api.PostAsync($"/api/admin/clinics/{_clinicId}/approve", null, _admin.Token);
        await Api.PostAsync($"/api/admin/clinics/{_clinicId}/approve", null, _admin.Token);

        Api.Note("Clinic information");
        await Api.PutAsync($"/api/clinic/{_clinicId}/info", new { clinicName = "PetCare A", address = "2 Le Loi", phone = "0909999999", description = "Open daily", logoUrl = "https://cdn.test/logo2.png", logoCloudinaryPublicId = "logos/2", openingHours = "{\"Mon-Fri\":\"08:00-17:00\"}" }, _clinicOwner.Token);
        await Api.PutAsync($"/api/clinic/{_clinicId}/info", new { clinicName = "Stolen" }, _stranger.Token);
        await Api.PatchAsync($"/api/clinic/{_clinicId}/location", new { latitude = 10.77, longitude = 106.7, appointmentBufferMins = 10 }, _clinicOwner.Token);
        await Api.PatchAsync($"/api/clinic/{_clinicId}/location", new { latitude = 10.77, longitude = 106.7 }, _stranger.Token);

        Api.Note("Services");
        var service = await Api.PostAsync($"/api/clinic/{_clinicId}/services", new { serviceName = "Checkup", description = "General", price = 200000, durationMins = 30 }, _clinicOwner.Token);
        await Api.PostAsync($"/api/clinic/{_clinicId}/services", new { serviceName = "Checkup", price = 1 }, _stranger.Token);
        await Api.PutAsync($"/api/clinic/{_clinicId}/services/{Id(service, "serviceId")}", new { price = 250000, durationMins = 40 }, _clinicOwner.Token);
        await Api.DeleteAsync($"/api/clinic/{_clinicId}/services/{Id(service, "serviceId")}", _clinicOwner.Token);

        Api.Note("Staff");
        await Api.PostAsync("/api/vet/profile", new { licenseNumber = "VET-1", specialization = "Surgery" }, _vet.Token);
        await Api.PostAsync("/api/vet/profile", new { licenseNumber = "VET-1" }, _vet.Token);
        await Api.PostAsync($"/api/clinic/{_clinicId}/staff", new { vetEmail = _vet.Email, role = "Assistant" }, _clinicOwner.Token);
        await Api.PostAsync($"/api/clinic/{_clinicId}/staff", new { vetEmail = _vet.Email, role = "Assistant" }, _clinicOwner.Token);
        await Api.PostAsync($"/api/clinic/{_clinicId}/staff", new { vetEmail = "nobody@petomi.test", role = "PrimaryVet" }, _clinicOwner.Token);
        await Api.PostAsync($"/api/clinic/{_clinicId}/staff", new { vetEmail = _vet.Email, role = "Boss" }, _clinicOwner.Token);
        _vetClinicId = await FindVetClinicIdAsync();
        await Api.PutAsync($"/api/clinic/{_clinicId}/staff/{_vetClinicId}/role", new { role = "PrimaryVet" }, _clinicOwner.Token);
        await Api.GetAsync($"/api/clinic/{_clinicId}/doctors", _petOwner.Token);
        await Api.PostAsync("/api/auth/toggle-role", new { targetRole = "Vet", clinicId = _clinicId }, _vet.Token);
        await Api.PostAsync("/api/auth/toggle-role", new { targetRole = "Vet", clinicId = _clinicId }, _petOwner.Token);

        Api.Note("Schedule");
        var schedule = await Api.PostAsync($"/api/clinic/{_clinicId}/staff/{_vetClinicId}/schedule", new { dayOfWeek = 1, startTime = "08:00:00", endTime = "11:00:00" }, _clinicOwner.Token);
        await Api.PostAsync($"/api/clinic/{_clinicId}/staff/{_vetClinicId}/schedule", new { dayOfWeek = 9, startTime = "12:00:00", endTime = "11:00:00" }, _clinicOwner.Token);
        await Api.GetAsync($"/api/clinic/{_clinicId}/schedule");
        await Api.DeleteAsync($"/api/clinic/{_clinicId}/staff/{_vetClinicId}/schedule/{Id(schedule, "scheduleId")}", _clinicOwner.Token);

        Api.Note("Inventory");
        var item = await Api.PostAsync($"/api/clinic/{_clinicId}/inventory", new { itemName = "Amoxicillin", unit = "viên", quantity = 20, lowStockThreshold = 10, unitPrice = 5000, expiryDate = "2030-01-01" }, _clinicOwner.Token);
        var itemPath = $"/api/clinic/{_clinicId}/inventory/{Id(item, "itemId")}";
        await Api.PostAsync($"{itemPath}/stock-in", new { amount = 5, note = "Refill" }, _clinicOwner.Token);
        await Api.PostAsync($"{itemPath}/stock-out", new { amount = 18 }, _clinicOwner.Token);
        await Api.PostAsync($"{itemPath}/stock-out", new { amount = 100 }, _clinicOwner.Token);
        await Api.GetAsync($"/api/clinic/{_clinicId}/inventory/low-stock", _clinicOwner.Token);
        await Api.DeleteAsync(itemPath, _clinicOwner.Token);
        await Api.GetAsync($"/api/clinic/{_clinicId}/inventory", _clinicOwner.Token);

        Api.Note("Public pages");
        await Api.GetAsync($"/api/clinic/{_clinicId}/public");
        await Api.GetAsync($"/api/public/clinics/{_clinicId}/profile");
        await Api.GetAsync("/api/public/clinics?keyword=PetCare%20A&latitude=10.77&longitude=106.7&radiusKm=5");

        Api.Note("Staff deactivation");
        await Api.PostAsync($"/api/clinic/{_clinicId}/staff/{_vetClinicId}/deactivate", new { reason = "Left" }, _clinicOwner.Token);
        await Api.GetAsync("/api/clinic/my-clinic", _clinicOwner.Token);

        Snapshot.Verify("clinic-setup", Api.Transcript);
    }

    [SqlFact]
    public async Task Appointments_are_booked_and_changed()
    {
        await OpenClinicAsync("b");
        var service = Id(await Setup.PostAsync($"/api/clinic/{_clinicId}/services", new { serviceName = "Checkup", price = 200000, durationMins = 30 }, _clinicOwner.Token), "serviceId");

        Api.Note("Booking");
        await Api.GetAsync($"/api/appointments/owner/doctors?clinicId={_clinicId}", _petOwner.Token);
        await Api.GetAsync($"/api/appointments/owner/available-slots?clinicId={_clinicId}&date={VisitDate:yyyy-MM-dd}&serviceId={service}", _petOwner.Token);
        var booked = await Api.PostAsync("/api/appointments/owner/book", Booking("08:00:00", service), _petOwner.Token);
        await Api.PostAsync("/api/appointments/owner/book", Booking("08:15:00", service), _petOwner.Token);
        await Api.PostAsync("/api/appointments/owner/book", Booking("08:00:00", service), _stranger.Token);
        await Api.PostAsync("/api/appointments/owner/book", new { clinicId = _clinicId, petId = _petId, appointmentDate = VisitDate, startTime = "09:00:00" }, _petOwner.Token);
        await Api.PostAsync("/api/appointments/owner/book", new { clinicId = _clinicId, vetClinicId = _vetClinicId, petId = _petId, appointmentDate = Today.AddDays(-1), startTime = "09:00:00" }, _petOwner.Token);
        await Api.GetAsync($"/api/appointments/owner/available-slots?clinicId={_clinicId}&date={VisitDate:yyyy-MM-dd}&serviceId={service}&vetClinicId={_vetClinicId}", _petOwner.Token);

        Api.Note("Rescheduling and cancelling by the owner");
        var id = Id(booked, "appointmentId");
        await Api.PostAsync($"/api/appointments/owner/{id}/reschedule", new { newDate = VisitDate, newStartTime = "09:00:00", newEndTime = "09:30:00" }, _petOwner.Token);
        await Api.PostAsync($"/api/appointments/owner/{id}/reschedule", new { newDate = VisitDate, newStartTime = "09:00:00", newEndTime = "09:30:00" }, _stranger.Token);
        await Api.PostAsync($"/api/appointments/owner/{id}/cancel", new { reason = "Busy" }, _petOwner.Token);
        await Api.PostAsync($"/api/appointments/owner/{id}/cancel", new { reason = "Busy" }, _petOwner.Token);

        Api.Note("Decisions by the clinic");
        var rejected = await Api.PostAsync("/api/appointments/owner/book", Booking("10:00:00", null), _petOwner.Token);
        await Api.PostAsync($"/api/appointments/{Id(rejected, "appointmentId")}/reject", new { reason = "Fully booked" }, _vet.Token);
        var missed = await Api.PostAsync("/api/appointments/owner/book", Booking("13:00:00", null), _petOwner.Token);
        await Api.PostAsync($"/api/appointments/{Id(missed, "appointmentId")}/confirm", null, _stranger.Token);
        await Api.PostAsync($"/api/appointments/{Id(missed, "appointmentId")}/confirm", null, _vet.Token);
        await Api.PostAsync($"/api/appointments/{Id(missed, "appointmentId")}/no-show", null, _vet.Token);
        var clinicCancelled = await Api.PostAsync("/api/appointments/owner/book", Booking("14:00:00", null), _petOwner.Token);
        await Api.PostAsync($"/api/appointments/{Id(clinicCancelled, "appointmentId")}/cancel", new { reason = "Vet is ill" }, _vet.Token);

        Api.Note("Walk-in, emergency and guests");
        await Api.PostAsync("/api/appointments/walk-in", Visit("15:00:00", "15:30:00"), _vet.Token);
        await Api.PostAsync("/api/appointments/walk-in", Visit("15:10:00", "15:40:00"), _vet.Token);
        await Api.PostAsync("/api/appointments/walk-in", Visit("15:00:00", "15:30:00"), _stranger.Token);
        await Api.PostAsync("/api/appointments/emergency", Visit("15:05:00", "15:35:00"), _vet.Token);
        await Api.PostAsync("/api/appointments/emergency", Visit("15:05:00", "15:35:00", forceConflictOverride: true), _vet.Token);
        await Api.PostAsync("/api/appointments/walk-in/guest-intake", GuestVisit("16:00:00", "16:30:00"), _vet.Token);
        await Api.PostAsync("/api/appointments/walk-in/guest-intake", GuestVisit("16:10:00", "16:40:00"), _vet.Token);
        await Api.PostAsync("/api/appointments/emergency/guest-intake", GuestVisit("16:10:00", "16:40:00"), _vet.Token);
        await Api.PostAsync("/api/appointments/emergency/guest-intake", GuestVisit("16:10:00", "16:40:00"), _stranger.Token);

        Api.Note("Lists");
        await Api.GetAsync("/api/appointments/owner?page=1&pageSize=20", _petOwner.Token);
        await Api.GetAsync($"/api/appointments?clinicId={_clinicId}&page=1&pageSize=50", _vet.Token);
        await Api.GetAsync($"/api/appointments?clinicId={_clinicId}&date={VisitDate:yyyy-MM-dd}&status=NoShow", _vet.Token);
        await Api.GetAsync($"/api/clinic/{_clinicId}/pets/search?search=Milo", _vet.Token);

        Snapshot.Verify("clinic-appointments", Api.Transcript);
    }

    [SqlFact]
    public async Task Requests_that_do_not_fit_the_clinic_are_refused()
    {
        await OpenClinicAsync("e");
        var retired = Id(await Setup.PostAsync($"/api/clinic/{_clinicId}/services", new { serviceName = "Retired", price = 1000, durationMins = 30 }, _clinicOwner.Token), "serviceId");
        await Setup.DeleteAsync($"/api/clinic/{_clinicId}/services/{retired}", _clinicOwner.Token);
        var item = Id(await Setup.PostAsync($"/api/clinic/{_clinicId}/inventory", new { itemName = "Gauze", unit = "cuộn", quantity = 5, lowStockThreshold = 1, unitPrice = 1000 }, _clinicOwner.Token), "itemId");
        var booked = Id(await Setup.PostAsync("/api/appointments/owner/book", Booking("08:00:00", null), _petOwner.Token), "appointmentId");
        await Setup.PostAsync("/api/appointments/owner/book", Booking("09:00:00", null), _petOwner.Token);
        var unknown = Guid.Parse("99999999-9999-9999-9999-999999999999");

        foreach (var (note, serviceId, vetClinicId, appointmentType) in new (string, Guid?, Guid, string)[]
        {
            ("A retired service", retired, _vetClinicId, "Checkup"),
            ("An unknown service", unknown, _vetClinicId, "Checkup"),
            ("An unknown doctor", null, unknown, "Checkup"),
            ("An unknown appointment type", null, _vetClinicId, "Party"),
            ("Everything wrong at once", retired, unknown, "Party")
        })
        {
            Api.Note(note);
            var visit = new
            {
                clinicId = _clinicId, vetClinicId, serviceId, appointmentType, petId = _petId, appointmentDate = VisitDate, startTime = "15:00:00", endTime = "15:30:00",
                ownerFullName = "Khach", ownerPhone = "0987654321", petName = "Mun", petSpecies = "Cat"
            };
            await Api.PostAsync("/api/appointments/owner/book", visit, _petOwner.Token);
            await Api.PostAsync("/api/appointments/walk-in", visit, _vet.Token);
            await Api.PostAsync("/api/appointments/emergency", visit, _vet.Token);
            await Api.PostAsync("/api/appointments/walk-in/guest-intake", visit, _vet.Token);
            await Api.PostAsync("/api/appointments/emergency/guest-intake", visit, _vet.Token);
            await Api.GetAsync($"/api/appointments/owner/available-slots?clinicId={_clinicId}&date={VisitDate:yyyy-MM-dd}&vetClinicId={vetClinicId}&serviceId={serviceId}", _petOwner.Token);
        }

        Api.Note("Rescheduling onto another appointment, and onto itself");
        await Api.PostAsync($"/api/appointments/owner/{booked}/reschedule", new { newDate = VisitDate, newStartTime = "09:10:00", newEndTime = "09:40:00" }, _petOwner.Token);
        await Api.PostAsync($"/api/appointments/owner/{booked}/reschedule", new { newDate = VisitDate, newStartTime = "08:10:00", newEndTime = "08:40:00" }, _petOwner.Token);

        await Setup.PostAsync("/api/clinic", ClinicBody("Rival"), _stranger.Token);
        foreach (var (note, actor) in new[] { ("The owner of another clinic", _stranger), ("Staff who own no clinic", _vet) })
        {
            Api.Note(note);
            var service = $"/api/clinic/{_clinicId}/services/{retired}";
            var schedules = $"/api/clinic/{_clinicId}/staff/{_vetClinicId}/schedule";
            var inventory = $"/api/clinic/{_clinicId}/inventory";
            await Api.PutAsync($"/api/clinic/{_clinicId}/info", new { clinicName = "Taken over" }, actor.Token);
            await Api.PatchAsync($"/api/clinic/{_clinicId}/resubmit", new { licenseNumber = "GP-9" }, actor.Token);
            await Api.PostAsync($"/api/clinic/{_clinicId}/services", new { serviceName = "Spa", price = 1000, durationMins = 30 }, actor.Token);
            await Api.PutAsync(service, new { price = 1 }, actor.Token);
            await Api.DeleteAsync(service, actor.Token);
            await Api.PostAsync(inventory, new { itemName = "Bandage", unit = "cuộn", quantity = 1, lowStockThreshold = 1, unitPrice = 1 }, actor.Token);
            await Api.PostAsync($"{inventory}/{item}/stock-in", new { amount = 1 }, actor.Token);
            await Api.PostAsync($"{inventory}/{item}/stock-out", new { amount = 1 }, actor.Token);
            await Api.DeleteAsync($"{inventory}/{item}", actor.Token);
            await Api.PostAsync(schedules, new { dayOfWeek = 1, startTime = "18:00:00", endTime = "19:00:00" }, actor.Token);
            await Api.DeleteAsync($"{schedules}/{unknown}", actor.Token);
        }

        Snapshot.Verify("clinic-refusals", Api.Transcript);
    }

    [SqlFact]
    public async Task Visit_is_examined_prescribed_invoiced_and_paid()
    {
        await OpenClinicAsync("c");
        var service = Id(await Setup.PostAsync($"/api/clinic/{_clinicId}/services", new { serviceName = "Checkup", price = 200000, durationMins = 30 }, _clinicOwner.Token), "serviceId");
        var item = Id(await Setup.PostAsync($"/api/clinic/{_clinicId}/inventory", new { itemName = "Amoxicillin", unit = "viên", quantity = 50, lowStockThreshold = 10, unitPrice = 5000 }, _clinicOwner.Token), "itemId");

        Api.Note("Check-in and examination");
        var appointment = await BookConfirmedAsync("08:00:00", service);
        await Api.PostAsync($"/api/appointments/{appointment}/checkin?clinicId={_clinicId}", null, _vet.Token);
        var examination = Id(await Api.PostAsync($"/api/examinations?clinicId={_clinicId}", new { appointmentId = appointment, chiefComplaint = "Cough", weightKg = 6.1, temperatureC = 38.5, heartRate = 90 }, _vet.Token), "id");
        await Api.PostAsync($"/api/examinations?clinicId={_clinicId}", new { appointmentId = appointment, chiefComplaint = "Again" }, _vet.Token);
        await Api.PutAsync($"/api/examinations/{examination}?clinicId={_clinicId}", new { diagnosis = "Bronchitis", treatmentPlan = "Rest", examinationNotes = "Mild" }, _vet.Token);

        Api.Note("Prescription");
        var prescription = await Api.PostAsync($"/api/examinations/{examination}/prescriptions?clinicId={_clinicId}", new { medicationName = "Amoxicillin", dosage = "1 viên", frequency = "2 lần/ngày", durationDays = 5, instructions = "After meals", inventoryItemId = item }, _vet.Token);
        var prescriptionId = Id(prescription, "id");
        await Api.PutAsync($"/api/examinations/{examination}/prescriptions/{prescriptionId}?clinicId={_clinicId}", new { durationDays = 3 }, _vet.Token);
        var extra = await Api.PostAsync($"/api/examinations/{examination}/prescriptions?clinicId={_clinicId}", new { medicationName = "Syrup", dosage = "5ml", frequency = "1 lần/ngày", durationDays = 2 }, _vet.Token);
        await Api.DeleteAsync($"/api/examinations/{examination}/prescriptions/{Id(extra, "id")}?clinicId={_clinicId}", _vet.Token);
        await Api.GetAsync($"/api/examinations/{examination}/prescriptions?clinicId={_clinicId}", _vet.Token);
        await Api.PostAsync($"/api/examinations/{examination}/complete?clinicId={_clinicId}", null, _vet.Token);
        await Api.GetAsync($"/api/examinations/by-appointment/{appointment}", _petOwner.Token);
        await Api.GetAsync($"/api/examinations/by-appointment/{appointment}", _vet.Token);

        Api.Note("Order and invoice for the visit, paid in cash");
        var order = Id(await Api.PostAsync("/api/orders", new
        {
            clinicId = _clinicId, customerUserId = _petOwner.UserId, petId = _petId, appointmentId = appointment, orderType = "Prescription",
            items = new[] { new { inventoryItemId = item, quantity = 6, sourceType = "Prescription", prescriptionId } }
        }, _clinicOwner.Token), "orderId");
        var invoice = Id(await Api.PostAsync($"/api/invoices/auto-compose?clinicId={_clinicId}", new { appointmentId = appointment, orderId = order, examinationId = examination, discountAmount = 10000 }, _clinicOwner.Token), "id");
        await Api.GetAsync($"/api/invoices/by-appointment/{appointment}?clinicId={_clinicId}", _clinicOwner.Token);
        await Api.PostAsync($"/api/invoices/{invoice}/pay?clinicId={_clinicId}", new { paymentMethod = "Cash", paidAmount = 1 }, _clinicOwner.Token);
        await Api.PostAsync($"/api/invoices/{invoice}/pay?clinicId={_clinicId}", new { paymentMethod = "Cash" }, _stranger.Token);
        await Api.PostAsync($"/api/invoices/{invoice}/pay?clinicId={_clinicId}", new { paymentMethod = "Cash" }, _clinicOwner.Token);
        await Api.PostAsync($"/api/invoices/{invoice}/pay?clinicId={_clinicId}", new { paymentMethod = "Cash" }, _clinicOwner.Token);

        Api.Note("Paying moved the stock, closed the order and completed the appointment");
        await Api.GetAsync($"/api/clinic/{_clinicId}/inventory", _clinicOwner.Token);
        await Api.GetAsync($"/api/orders/{order}?clinicId={_clinicId}", _clinicOwner.Token);
        await Api.GetAsync("/api/appointments/owner", _petOwner.Token);

        Api.Note("Cancelling a paid invoice needs a refund confirmation");
        await Api.PostAsync($"/api/invoices/{invoice}/cancel?clinicId={_clinicId}", new { }, _clinicOwner.Token);
        await Api.PostAsync($"/api/invoices/{invoice}/cancel?clinicId={_clinicId}", new { cancelReason = "Wrong price" }, _clinicOwner.Token);
        await Api.GetAsync($"/api/invoices/manual-refunds/pending?clinicId={_clinicId}", _clinicOwner.Token);
        await Api.PostAsync($"/api/invoices/{invoice}/refund-confirmation?clinicId={_clinicId}", new { refundNote = "Cash returned" }, _clinicOwner.Token);

        Api.Note("Retail order paid by bank transfer");
        var retail = Id(await Api.PostAsync("/api/orders", new { clinicId = _clinicId, orderType = "Retail", items = new[] { new { inventoryItemId = item, quantity = 2 } } }, _clinicOwner.Token), "orderId");
        await Api.PostAsync("/api/orders", new { clinicId = _clinicId, orderType = "Retail", items = new[] { new { inventoryItemId = item, quantity = 9999 } } }, _clinicOwner.Token);
        var retailInvoice = Id(await Api.PostAsync($"/api/invoices/auto-compose?clinicId={_clinicId}", new { orderId = retail }, _clinicOwner.Token), "id");
        await Api.PostAsync($"/api/invoices/{retailInvoice}/sepay/payment-request?clinicId={_clinicId}", new { }, _clinicOwner.Token);
        await Api.GetAsync($"/api/clinic-payments/{_clinicId}/sepay-account", _clinicOwner.Token);
        await Api.PutAsync($"/api/clinic-payments/{_clinicId}/sepay-account", new { bankCode = "TPB", accountNumber = "99887766", bankName = "TPBank", accountName = "PETCARE" }, _clinicOwner.Token);
        await Api.PutAsync($"/api/clinic-payments/{_clinicId}/sepay-account", new { bankCode = "VCB", accountNumber = "99887766", accountName = "PETCARE" }, _clinicOwner.Token);
        await Api.GetAsync($"/api/clinic-payments/{_clinicId}/sepay-account", _clinicOwner.Token);
        await Api.PostAsync($"/api/invoices/{retailInvoice}/sepay/payment-request?clinicId={_clinicId}", new { }, _clinicOwner.Token);
        await Api.GetAsync($"/api/invoices/{retailInvoice}/sepay/payment-status?clinicId={_clinicId}", _clinicOwner.Token);
        await Api.GetAsync($"/api/invoices/by-order/{retail}?clinicId={_clinicId}", _clinicOwner.Token);
        await Api.PostAsync($"/api/invoices/{retailInvoice}/pay?clinicId={_clinicId}", new { paymentMethod = "BankTransfer" }, _clinicOwner.Token);
        await Api.GetAsync($"/api/clinic/{_clinicId}/inventory", _clinicOwner.Token);

        Api.Note("Manual invoice and cancelled order");
        var other = Id(await Api.PostAsync("/api/orders", new { clinicId = _clinicId, orderType = "Retail", confirmImmediately = false, items = new[] { new { inventoryItemId = item, quantity = 1 } } }, _clinicOwner.Token), "orderId");
        await Api.PostAsync($"/api/orders/{other}/confirm?clinicId={_clinicId}", null, _clinicOwner.Token);
        await Api.PostAsync($"/api/orders/{other}/cancel?clinicId={_clinicId}", null, _clinicOwner.Token);
        var second = await BookConfirmedAsync("10:00:00", service);
        await Api.PostAsync($"/api/invoices?clinicId={_clinicId}", new { appointmentId = second, totalAmount = 200000, items = new[] { new { itemType = "Service", description = "Checkup", quantity = 1, unitPrice = 200000, serviceId = service } } }, _clinicOwner.Token);

        Api.Note("Billing reports");
        await Api.GetAsync($"/api/invoices/unpaid-aging?clinicId={_clinicId}", _clinicOwner.Token);
        await Api.GetAsync($"/api/invoices/billing-summary?clinicId={_clinicId}", _clinicOwner.Token);
        await Api.GetAsync($"/api/invoices/sepay/reconciliation?clinicId={_clinicId}", _clinicOwner.Token);
        await Api.GetAsync($"/api/invoices/billing-summary?clinicId={_clinicId}", _stranger.Token);

        Api.Note("Reviews");
        await Api.PostAsync("/api/clinic-reviews", new { clinicId = _clinicId, appointmentId = appointment, rating = 5, reviewContent = "Rất tận tâm và chu đáo" }, _petOwner.Token);
        await Api.PostAsync("/api/clinic-reviews", new { clinicId = _clinicId, appointmentId = appointment, rating = 4, reviewContent = "Đổi ý một chút sau đó" }, _petOwner.Token);
        await Api.PostAsync("/api/clinic-reviews", new { clinicId = _clinicId, rating = 1, reviewContent = "Chưa từng đến phòng khám" }, _stranger.Token);
        await Api.GetAsync("/api/clinic-reviews/mine", _petOwner.Token);
        await Api.GetAsync($"/api/clinic-reviews/clinic/{_clinicId}");

        Api.Note("Health overview through the clinic relationship and through a share code");
        await Api.GetAsync($"/api/clinic/{_clinicId}/pets/{_petId}/health-overview", _vet.Token);
        await Api.GetAsync($"/api/clinic/{_clinicId}/pets/{_petId}/health-overview", _stranger.Token);
        var share = await Setup.PostAsync($"/api/pets/{_petId}/health-shares", new { scope = "FullHealthProfile", accessMode = "OneTime" }, _petOwner.Token);
        var shareCode = Data(share)["displayCode"]?.GetValue<string>() ?? Data(share)["shareCode"]!.GetValue<string>();
        await Api.PostAsync($"/api/clinic/{_clinicId}/pet-health-shares/resolve", new { shareCode }, _vet.Token);
        await Api.PostAsync($"/api/clinic/{_clinicId}/pet-health-shares/resolve", new { shareCode }, _vet.Token);
        await Api.PostAsync($"/api/clinic/{_clinicId}/pet-health-shares/resolve", new { shareCode = "HLT-222-222" }, _vet.Token);
        await Api.GetAsync($"/api/clinic/{_clinicId}/pets/{_petId}/health-overview?shareCode={shareCode}", _vet.Token);

        Api.Note("What each scope of a share code shows");
        await Setup.PostAsync($"/api/pets/{_petId}/medical-records", new { recordType = "Allergy", title = "Dị ứng gà", recordDate = "2026-01-02", attachmentUrl = "https://cdn.test/a.pdf" }, _petOwner.Token);
        await Setup.PutAsync($"/api/pets/{_petId}/health-profile", new { allergies = "Phấn hoa", chronicConditions = "Viêm da", currentWeightKg = 4.5 }, _petOwner.Token);
        foreach (var scope in new[] { "EmergencySummary", "ClinicVisit", "FullHealthProfile" })
        {
            var scoped = Data(await Setup.PostAsync($"/api/pets/{_petId}/health-shares", new { scope, accessMode = "OneTime" }, _petOwner.Token));
            var code = scoped["displayCode"]?.GetValue<string>() ?? scoped["shareCode"]!.GetValue<string>();
            Api.Note(scope);
            await Api.GetAsync($"/api/clinic/{_clinicId}/pets/{_petId}/health-overview?shareCode={code}", _vet.Token);
        }

        await Api.GetAsync($"/api/clinic/{_clinicId}/pets/{_petId}/health-overview?shareCode=HLT-222-222", _vet.Token);
        var otherPet = Id(await Setup.PostAsync("/api/pets", new { name = "Other", species = "Dog" }, _petOwner.Token), "petId");
        await Api.GetAsync($"/api/clinic/{_clinicId}/pets/{otherPet}/health-overview?shareCode={shareCode}", _vet.Token);
        await Api.GetAsync($"/api/clinic/{_clinicId}/pets/{otherPet}/health-overview", _vet.Token);

        Api.Note("The visit shows on the timeline of the pet");
        await Api.GetAsync($"/api/pets/{_petId}/timeline?activityType=Appointment&page=1&pageSize=50", _petOwner.Token);
        await Api.GetAsync($"/api/pets/{_petId}/timeline?activityType=clinicexamination&page=1&pageSize=50", _petOwner.Token);

        Snapshot.Verify("clinic-visit", Api.Transcript);
    }

    private static object ClinicBody(string name) => new
    {
        clinicName = name,
        address = "1 Le Loi",
        phone = "0901111111",
        email = "clinic@petomi.test",
        licenseNumber = $"GP-{name}",
        licenseImageUrl = "https://cdn.test/l1.png",
        licenseCloudinaryPublicId = "licenses/1",
        logoUrl = "https://cdn.test/logo1.png",
        logoCloudinaryPublicId = "logos/1"
    };

    private object Booking(string startTime, Guid? serviceId) => new
    {
        clinicId = _clinicId, vetClinicId = _vetClinicId, petId = _petId, serviceId, appointmentDate = VisitDate, startTime,
        appointmentType = "Checkup", notes = "First visit"
    };

    private object Visit(string startTime, string endTime, bool forceConflictOverride = false) => new
    {
        clinicId = _clinicId, vetClinicId = _vetClinicId, petId = _petId, appointmentDate = VisitDate, startTime, endTime, forceConflictOverride
    };

    private object GuestVisit(string startTime, string endTime) => new
    {
        clinicId = _clinicId, vetClinicId = _vetClinicId, ownerFullName = "Khach Vang Lai", ownerPhone = "0987 654 321", ownerAddress = "Q3",
        petName = "Mun", petSpecies = "Cat", petBreed = "Mướp", petGender = "Female", appointmentDate = VisitDate, startTime, endTime, notes = "No account"
    };

    private async Task SignUpEveryoneAsync(string suffix)
    {
        _admin = await SignUpAdminAsync($"admin-{suffix}");
        _clinicOwner = await SignUpAsync($"clinic-{suffix}");
        _vet = await SignUpAsync($"vet-{suffix}");
        _petOwner = await SignUpAsync($"owner-{suffix}");
        _stranger = await SignUpAsync($"stranger-{suffix}");
    }

    private async Task OpenClinicAsync(string suffix)
    {
        await SignUpEveryoneAsync(suffix);
        _clinicId = Id(await Setup.PostAsync("/api/clinic", ClinicBody($"PetCare {suffix}"), _clinicOwner.Token), "clinicId");
        await Setup.PostAsync($"/api/admin/clinics/{_clinicId}/approve", null, _admin.Token);
        await Setup.PostAsync("/api/vet/profile", new { licenseNumber = $"VET-{suffix}", specialization = "Surgery" }, _vet.Token);
        await Setup.PostAsync($"/api/clinic/{_clinicId}/staff", new { vetEmail = _vet.Email, role = "PrimaryVet" }, _clinicOwner.Token);
        _vetClinicId = await FindVetClinicIdAsync();
        for (var day = 0; day < 7; day++)
            await Setup.PostAsync($"/api/clinic/{_clinicId}/staff/{_vetClinicId}/schedule", new { dayOfWeek = day, startTime = "08:00:00", endTime = "10:00:00" }, _clinicOwner.Token);
        _petId = Id(await Setup.PostAsync("/api/pets", new { name = "Milo", species = "Dog", breed = "Poodle" }, _petOwner.Token), "petId");
    }

    /// <summary>
    /// Nothing in the API sends this command since the webhook was given to Premium payments alone.
    /// The behaviour is still recorded so that it can be connected again without surprises.
    /// </summary>
    [SqlFact]
    public async Task Bank_transfers_are_matched_with_invoices()
    {
        await OpenClinicAsync("d");
        var service = Id(await Setup.PostAsync($"/api/clinic/{_clinicId}/services", new { serviceName = "Checkup", price = 200000, durationMins = 30 }, _clinicOwner.Token), "serviceId");
        var item = Id(await Setup.PostAsync($"/api/clinic/{_clinicId}/inventory", new { itemName = "Collar", unit = "cái", quantity = 20, lowStockThreshold = 1, unitPrice = 50000 }, _clinicOwner.Token), "itemId");
        await Setup.PutAsync($"/api/clinic-payments/{_clinicId}/sepay-account", new { bankCode = "TPB", accountNumber = "55667788", accountName = "PETCARE" }, _clinicOwner.Token);

        Api.Note("Paid by payment reference: stock, order and appointment follow; a repeated webhook changes nothing");
        var appointment = await BookConfirmedAsync("08:00:00", service);
        await Setup.PostAsync($"/api/appointments/{appointment}/checkin?clinicId={_clinicId}", null, _vet.Token);
        var order = Id(await Setup.PostAsync("/api/orders", new
        {
            clinicId = _clinicId, customerUserId = _petOwner.UserId, petId = _petId, appointmentId = appointment, orderType = "Retail",
            items = new[] { new { inventoryItemId = item, quantity = 3 } }
        }, _clinicOwner.Token), "orderId");
        var invoice = await Setup.PostAsync($"/api/invoices/auto-compose?clinicId={_clinicId}", new { appointmentId = appointment, orderId = order }, _clinicOwner.Token);
        var request = await Setup.PostAsync($"/api/invoices/{Id(invoice, "id")}/sepay/payment-request?clinicId={_clinicId}", new { }, _clinicOwner.Token);
        var paid = Transfer(1, Amount(invoice), $"CK {Text(request, "paymentReference")}");
        await SendAsync(paid);
        await SendAsync(paid);
        await Api.GetAsync($"/api/invoices/by-appointment/{appointment}?clinicId={_clinicId}", _clinicOwner.Token);
        await Api.GetAsync($"/api/orders/{order}?clinicId={_clinicId}", _clinicOwner.Token);
        await Api.GetAsync($"/api/clinic/{_clinicId}/inventory", _clinicOwner.Token);
        await Api.GetAsync("/api/appointments/owner", _petOwner.Token);

        Api.Note("Paid by invoice code, too little, unknown content, outgoing and unknown account");
        var byCode = await RetailInvoiceAsync(item);
        var tooLittle = await RetailInvoiceAsync(item);
        await SendAsync(Transfer(2, Amount(byCode), $"CK {Text(byCode, "invoiceCode")}"));
        await SendAsync(Transfer(3, 1, $"CK {Text(tooLittle, "invoiceCode")}"));
        await SendAsync(Transfer(4, Amount(tooLittle), "no reference"));
        await SendAsync(Transfer(5, Amount(tooLittle), $"CK {Text(tooLittle, "invoiceCode")}", transferType: "out"));
        await SendAsync(Transfer(6, 1, "nobody", account: "000"));
        var reconciliation = await Api.GetAsync($"/api/invoices/sepay/reconciliation?clinicId={_clinicId}", _clinicOwner.Token);
        await Api.GetAsync($"/api/clinic/{_clinicId}/inventory", _clinicOwner.Token);

        Api.Note("Staff match one transfer by hand and dismiss another");
        var enough = Transaction(reconciliation, "no reference");
        await Api.PostAsync($"/api/invoices/sepay/reconciliation/{enough}/manual-match?clinicId={_clinicId}", new { invoiceId = Id(tooLittle, "id"), reviewNote = "Called the customer" }, _stranger.Token);
        await Api.PostAsync($"/api/invoices/sepay/reconciliation/{enough}/manual-match?clinicId={_clinicId}", new { invoiceId = Id(tooLittle, "id"), reviewNote = "Called the customer" }, _clinicOwner.Token);
        await Api.PostAsync($"/api/invoices/sepay/reconciliation/{enough}/manual-match?clinicId={_clinicId}", new { invoiceId = Id(tooLittle, "id"), reviewNote = "Again" }, _clinicOwner.Token);
        await Api.GetAsync($"/api/invoices/sepay/reconciliation?clinicId={_clinicId}", _clinicOwner.Token);
        await Api.GetAsync($"/api/clinic/{_clinicId}/inventory", _clinicOwner.Token);

        Snapshot.Verify("clinic-bank-transfers", Api.Transcript);
    }

    private async Task<JsonNode?> RetailInvoiceAsync(Guid item)
    {
        var order = Id(await Setup.PostAsync("/api/orders", new { clinicId = _clinicId, orderType = "Retail", items = new[] { new { inventoryItemId = item, quantity = 1 } } }, _clinicOwner.Token), "orderId");
        return await Setup.PostAsync($"/api/invoices/auto-compose?clinicId={_clinicId}", new { orderId = order }, _clinicOwner.Token);
    }

    private static decimal Amount(JsonNode? invoice) => Data(invoice)["finalAmount"]!.GetValue<decimal>();

    private static HandleSePayWebhookCommand Transfer(long id, decimal amount, string content, string transferType = "in", string account = "55667788") =>
        new(
            new SePayWebhookRequest
            {
                Id = id, Gateway = "TPBank", TransactionDate = "2026-01-01 10:00:00", AccountNumber = account,
                Content = content, TransferType = transferType, TransferAmount = amount, ReferenceCode = $"FT{id}"
            },
            PetOmiApiFactory.SePayApiKey,
            "{}");

    private static Guid Transaction(JsonNode? reconciliation, string content) =>
        Data(reconciliation).AsArray()
            .Where(item => item!["transferContent"]!.GetValue<string>() == content)
            .Select(item => item!["paymentTransactionId"]!.GetValue<Guid>())
            .Single();

    private async Task<Guid> FindVetClinicIdAsync()
    {
        var doctors = await Setup.GetAsync($"/api/clinic/{_clinicId}/doctors", _clinicOwner.Token);
        return Data(doctors).AsArray()
            .Where(doctor => doctor!["userId"]!.GetValue<Guid>() == _vet.UserId)
            .Select(doctor => doctor!["vetClinicId"]!.GetValue<Guid>())
            .Single();
    }

    private async Task<Guid> BookConfirmedAsync(string startTime, Guid serviceId)
    {
        var appointment = Id(await Setup.PostAsync("/api/appointments/owner/book", Booking(startTime, serviceId), _petOwner.Token), "appointmentId");
        await Setup.PostAsync($"/api/appointments/{appointment}/confirm", null, _vet.Token);
        return appointment;
    }
}
