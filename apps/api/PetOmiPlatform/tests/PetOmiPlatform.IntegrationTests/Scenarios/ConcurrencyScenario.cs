using System.Text.Json.Nodes;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using PetOmiPlatform.Application.Features.Invoice.Command;
using PetOmiPlatform.Application.Features.Invoice.DTOs.Request;
using PetOmiPlatform.IntegrationTests.Infrastructure;

namespace PetOmiPlatform.IntegrationTests.Scenarios;

/// <summary>What happens when several people do the same thing at the same moment.</summary>
public sealed class ConcurrencyScenario(ApiFixture fixture) : ScenarioTest(fixture)
{
    private static readonly DateOnly VisitDate = Today.AddDays(7);

    private Actor _admin = null!;
    private Actor _vet = null!;
    private Actor _petOwner = null!;
    private Guid _petId;

    [SqlFact]
    public async Task A_doctor_gets_one_appointment_at_a_time_however_it_is_made()
    {
        var clinic = await OpenClinicAsync("booking");

        var answers = await AtOnceAsync(
            Book(clinic, "08:00:00"),
            Book(clinic, "08:15:00"),
            WalkIn(clinic, "08:00:00", "08:30:00"),
            WalkIn(clinic, "08:10:00", "08:40:00"),
            Emergency(clinic, "08:00:00", "08:30:00"),
            GuestVisit(clinic, "08:20:00", "08:50:00"));

        AssertOneSucceeded(answers, refusedWith: 409);
    }

    [SqlFact]
    public async Task A_doctor_with_two_clinics_gets_one_appointment_at_a_time()
    {
        var first = await OpenClinicAsync("two-a");
        var second = await OpenClinicAsync("two-b", _vet);

        var answers = await AtOnceAsync(
            Book(first, "08:00:00"), Book(second, "08:00:00"), Book(first, "08:00:00"), Book(second, "08:00:00"));

        AssertOneSucceeded(answers, refusedWith: 409);
    }

    [SqlFact]
    public async Task Appointments_are_not_moved_to_the_same_time()
    {
        var clinic = await OpenClinicAsync("moving");
        var appointments = await BookAllAsync(clinic, "08:00:00", "09:00:00", "10:00:00", "11:00:00");

        var answers = await AtOnceAsync(
            [.. appointments.Select(appointment => Reschedule(appointment, VisitDate, "14:00:00", "14:30:00"))]);

        AssertOneSucceeded(answers, refusedWith: 409);
    }

    /// <summary>One request changes the date, the other the time. Mixed, they give a time that nobody has checked.</summary>
    [SqlFact]
    public async Task An_appointment_moved_twice_ends_up_where_one_of_the_requests_put_it()
    {
        var clinic = await OpenClinicAsync("twice");
        string[] times = ["08:00:00", "09:00:00", "10:00:00", "11:00:00", "12:00:00", "13:00:00"];
        var appointments = await BookAllAsync(clinic, times);

        await AtOnceAsync([.. appointments.SelectMany((appointment, index) => new[]
        {
            Reschedule(appointment, VisitDate, times[index].Replace(":00:00", ":30:00"), times[index].Replace(":00:00", ":59:00")),
            Reschedule(appointment, VisitDate.AddDays(1), times[index], times[index].Replace(":00:00", ":29:00"))
        })]);

        foreach (var moved in await AppointmentsAsync())
        {
            var date = moved["appointmentDate"]!.GetValue<string>();
            var start = moved["startTime"]!.GetValue<string>();
            Assert.Equal(date == $"{VisitDate:yyyy-MM-dd}", start.EndsWith(":30:00", StringComparison.Ordinal));
        }
    }

    [SqlFact]
    public async Task Appointments_at_different_times_do_not_hinder_each_other()
    {
        var clinic = await OpenClinicAsync("busy");

        var answers = await AtOnceAsync(
            [.. Enumerable.Range(8, 8).Select(hour => Book(clinic, $"{hour:00}:00:00"))]);

        Assert.All(answers, answer => Assert.Equal(200, Status(answer)));
    }

    [SqlFact]
    public async Task Every_invoice_paid_at_the_same_time_takes_its_items_from_stock()
    {
        var clinic = await OpenClinicAsync("stock");
        var item = await AddItemAsync(clinic, 5);
        var invoices = await InvoicesAsync(clinic, 5, (item, 1));

        var answers = await AtOnceAsync([.. invoices.Select(invoice => Pay(clinic, invoice))]);

        Assert.All(answers, answer => Assert.Equal(200, Status(answer)));
        Assert.Equal(0, await QuantityAsync(clinic, item));
    }

    [SqlFact]
    public async Task No_more_is_sold_than_there_is()
    {
        var clinic = await OpenClinicAsync("scarce");
        var item = await AddItemAsync(clinic, 3);
        var invoices = await InvoicesAsync(clinic, 6, (item, 1));

        var answers = await AtOnceAsync([.. invoices.Select(invoice => Pay(clinic, invoice))]);

        Assert.Equal([200, 200, 200, 400, 400, 400], answers.Select(Status).Order());
        Assert.Equal(0, await QuantityAsync(clinic, item));
    }

    [SqlFact]
    public async Task Invoices_that_share_several_items_do_not_block_each_other()
    {
        var clinic = await OpenClinicAsync("mixed");
        var items = new[] { await AddItemAsync(clinic, 20), await AddItemAsync(clinic, 20), await AddItemAsync(clinic, 20) };
        var invoices = await InvoicesAsync(clinic, 8, [.. items.Select(item => (item, 1))]);

        var answers = await AtOnceAsync([.. invoices.Select(invoice => Pay(clinic, invoice))]);

        Assert.All(answers, answer => Assert.Equal(200, Status(answer)));
        foreach (var item in items)
            Assert.Equal(12, await QuantityAsync(clinic, item));
    }

    [SqlFact]
    public async Task Stock_counted_in_and_out_at_the_same_time_adds_up()
    {
        var clinic = await OpenClinicAsync("count");
        var item = await AddItemAsync(clinic, 20);

        var answers = await AtOnceAsync([.. Enumerable.Range(0, 5).SelectMany(_ => new[]
        {
            Adjust(clinic, item, "stock-in", 3),
            Adjust(clinic, item, "stock-out", 1)
        })]);

        Assert.All(answers, answer => Assert.Equal(200, Status(answer)));
        Assert.Equal(30, await QuantityAsync(clinic, item));
    }

    [SqlFact]
    public async Task An_invoice_is_paid_once()
    {
        var clinic = await OpenClinicAsync("double");
        var item = await AddItemAsync(clinic, 20);
        var invoice = (await InvoicesAsync(clinic, 1, (item, 3))).Single();

        var answers = await AtOnceAsync([.. Enumerable.Repeat(Pay(clinic, invoice), 4)]);

        AssertOneSucceeded(answers, refusedWith: 400);
        Assert.Equal(17, await QuantityAsync(clinic, item));
    }

    [SqlFact]
    public async Task An_invoice_cancelled_while_it_is_paid_is_either_unpaid_or_to_be_refunded()
    {
        var clinic = await OpenClinicAsync("cancel");
        var item = await AddItemAsync(clinic, 20);
        var invoices = await InvoicesAsync(clinic, 8, (item, 1));

        var answers = await AtOnceAsync(
            [.. invoices.Select(invoice => Pay(clinic, invoice)), .. invoices.Select(invoice => Cancel(clinic, invoice))]);

        var paid = answers.Take(invoices.Count).Count(answer => Status(answer) == 200);
        var refunds = Data(await Setup.GetAsync($"/api/invoices/manual-refunds/pending?clinicId={clinic.Id}&page=1&pageSize=50", clinic.Owner.Token)).AsArray();
        Assert.All(answers.Skip(invoices.Count), answer => Assert.Equal(200, Status(answer)));
        Assert.Equal(paid, refunds.Count);
        Assert.Equal(20 - paid, await QuantityAsync(clinic, item));
    }

    /// <summary>No route sends this command at the moment; see <see cref="ClinicScenario.Bank_transfers_are_matched_with_invoices"/>.</summary>
    [SqlFact]
    public async Task Two_transfers_for_one_invoice_take_its_items_once()
    {
        var clinic = await OpenClinicAsync("transfer");
        await Setup.PutAsync($"/api/clinic-payments/{clinic.Id}/sepay-account", new { bankCode = "TPB", accountNumber = "99887766", accountName = "PETCARE" }, clinic.Owner.Token);
        var item = await AddItemAsync(clinic, 20);
        var invoice = (await InvoicesAsync(clinic, 1, (item, 3))).Single();
        var pending = await Setup.PostAsync($"/api/invoices/{invoice}/sepay/payment-request?clinicId={clinic.Id}", new { }, clinic.Owner.Token);
        var reference = Text(pending, "paymentReference");

        await Task.WhenAll(Enumerable.Range(1, 4).Select(async id =>
        {
            await using var scope = Fixture.Factory.Services.CreateAsyncScope();
            await scope.ServiceProvider.GetRequiredService<ISender>().Send(new HandleSePayWebhookCommand(
                new SePayWebhookRequest
                {
                    Id = id, Gateway = "TPBank", TransactionDate = "2026-01-01 10:00:00", AccountNumber = "99887766",
                    Content = $"CK {reference}", TransferType = "in", TransferAmount = 1_000_000, ReferenceCode = $"FT{id}"
                },
                PetOmiApiFactory.SePayApiKey,
                "{}"));
        }));

        Assert.Equal(17, await QuantityAsync(clinic, item));
    }

    private sealed record Clinic(Guid Id, Guid DoctorId, Actor Owner);

    private async Task<Clinic> OpenClinicAsync(string name, Actor? doctor = null)
    {
        if (doctor == null)
        {
            _admin = await SignUpAdminAsync($"admin-{name}");
            _vet = doctor = await SignUpAsync($"vet-{name}");
            await Setup.PostAsync("/api/vet/profile", new { licenseNumber = $"VET-{name}", specialization = "Surgery" }, doctor.Token);
            _petOwner = await SignUpAsync($"owner-{name}");
            _petId = Id(await Setup.PostAsync("/api/pets", new { name = "Milo", species = "Dog", breed = "Poodle" }, _petOwner.Token), "petId");
        }

        var owner = await SignUpAsync($"clinic-{name}");
        var clinic = Id(await Setup.PostAsync("/api/clinic", new
        {
            clinicName = name, address = "1 Le Loi", phone = "0901234567", email = $"{name}@petomi.test",
            licenseNumber = $"LIC-{name}", licenseImageUrl = "https://cdn.test/license.png"
        }, owner.Token), "clinicId");
        await Setup.PostAsync($"/api/admin/clinics/{clinic}/approve", null, _admin.Token);
        await Setup.PostAsync($"/api/clinic/{clinic}/staff", new { vetEmail = doctor.Email, role = "PrimaryVet" }, owner.Token);
        var doctors = Data(await Setup.GetAsync($"/api/clinic/{clinic}/doctors", owner.Token)).AsArray();
        var doctorId = doctors.Single(entry => entry!["userId"]!.GetValue<Guid>() == doctor.UserId)!["vetClinicId"]!.GetValue<Guid>();
        return new Clinic(clinic, doctorId, owner);
    }

    /// <summary>Sends all requests at the same moment, each over its own connection.</summary>
    private Task<JsonNode?[]> AtOnceAsync(params Func<ApiRecorder, Task<JsonNode?>>[] requests)
    {
        var connections = requests.Select(_ => Fixture.CreateRecorder()).ToList();
        return Task.WhenAll(requests.Select((request, index) => request(connections[index])));
    }

    private static int Status(JsonNode? answer) => answer!["statusCode"]!.GetValue<int>();

    private static void AssertOneSucceeded(IReadOnlyCollection<JsonNode?> answers, int refusedWith) =>
        Assert.Equal([200, .. Enumerable.Repeat(refusedWith, answers.Count - 1)], answers.Select(Status).Order());

    private Func<ApiRecorder, Task<JsonNode?>> Book(Clinic clinic, string startTime) =>
        api => api.PostAsync("/api/appointments/owner/book", new
        {
            clinicId = clinic.Id, vetClinicId = clinic.DoctorId, petId = _petId, appointmentDate = VisitDate, startTime, appointmentType = "Checkup"
        }, _petOwner.Token);

    private Func<ApiRecorder, Task<JsonNode?>> WalkIn(Clinic clinic, string startTime, string endTime) =>
        api => api.PostAsync("/api/appointments/walk-in", new
        {
            clinicId = clinic.Id, vetClinicId = clinic.DoctorId, petId = _petId, appointmentDate = VisitDate, startTime, endTime
        }, _vet.Token);

    private Func<ApiRecorder, Task<JsonNode?>> Emergency(Clinic clinic, string startTime, string endTime) =>
        api => api.PostAsync("/api/appointments/emergency", new
        {
            clinicId = clinic.Id, vetClinicId = clinic.DoctorId, petId = _petId, appointmentDate = VisitDate, startTime, endTime
        }, _vet.Token);

    private Func<ApiRecorder, Task<JsonNode?>> GuestVisit(Clinic clinic, string startTime, string endTime) =>
        api => api.PostAsync("/api/appointments/walk-in/guest-intake", new
        {
            clinicId = clinic.Id, vetClinicId = clinic.DoctorId, ownerFullName = "Khach Vang Lai", ownerPhone = "0987654321",
            petName = "Mun", petSpecies = "Cat", petGender = "Female", appointmentDate = VisitDate, startTime, endTime
        }, _vet.Token);

    private Func<ApiRecorder, Task<JsonNode?>> Reschedule(Guid appointment, DateOnly newDate, string newStartTime, string newEndTime) =>
        api => api.PostAsync($"/api/appointments/owner/{appointment}/reschedule", new { newDate, newStartTime, newEndTime }, _petOwner.Token);

    private async Task<List<Guid>> BookAllAsync(Clinic clinic, params string[] startTimes)
    {
        var appointments = new List<Guid>();
        foreach (var startTime in startTimes)
            appointments.Add(Id(await Book(clinic, startTime)(Setup), "appointmentId"));
        return appointments;
    }

    private async Task<IEnumerable<JsonNode>> AppointmentsAsync() =>
        Data(await Setup.GetAsync("/api/appointments/owner?page=1&pageSize=50", _petOwner.Token))["items"]!.AsArray().Select(entry => entry!);

    private async Task<Guid> AddItemAsync(Clinic clinic, int quantity) =>
        Id(await Setup.PostAsync($"/api/clinic/{clinic.Id}/inventory", new
        {
            itemName = "Collar", unit = "cái", quantity, lowStockThreshold = 1, unitPrice = 50000
        }, clinic.Owner.Token), "itemId");

    private async Task<int> QuantityAsync(Clinic clinic, Guid item) =>
        Data(await Setup.GetAsync($"/api/clinic/{clinic.Id}/inventory", clinic.Owner.Token)).AsArray()
            .Single(entry => entry!["itemId"]!.GetValue<Guid>() == item)!["quantity"]!.GetValue<int>();

    private async Task<List<Guid>> InvoicesAsync(Clinic clinic, int count, params (Guid Item, int Quantity)[] sold)
    {
        var invoices = new List<Guid>();
        for (var number = 0; number < count; number++)
        {
            var order = Id(await Setup.PostAsync("/api/orders", new
            {
                clinicId = clinic.Id, orderType = "Retail", items = sold.Select(line => new { inventoryItemId = line.Item, quantity = line.Quantity })
            }, clinic.Owner.Token), "orderId");
            invoices.Add(Id(await Setup.PostAsync($"/api/invoices/auto-compose?clinicId={clinic.Id}", new { orderId = order }, clinic.Owner.Token), "id"));
        }

        return invoices;
    }

    private static Func<ApiRecorder, Task<JsonNode?>> Pay(Clinic clinic, Guid invoice) =>
        api => api.PostAsync($"/api/invoices/{invoice}/pay?clinicId={clinic.Id}", new { paymentMethod = "Cash" }, clinic.Owner.Token);

    private static Func<ApiRecorder, Task<JsonNode?>> Cancel(Clinic clinic, Guid invoice) =>
        api => api.PostAsync($"/api/invoices/{invoice}/cancel?clinicId={clinic.Id}", new { cancelReason = "Changed their mind" }, clinic.Owner.Token);

    private static Func<ApiRecorder, Task<JsonNode?>> Adjust(Clinic clinic, Guid item, string direction, int amount) =>
        api => api.PostAsync($"/api/clinic/{clinic.Id}/inventory/{item}/{direction}", new { amount }, clinic.Owner.Token);
}
