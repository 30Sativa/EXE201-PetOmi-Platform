using PetOmiPlatform.IntegrationTests.Infrastructure;

namespace PetOmiPlatform.IntegrationTests.Scenarios;

public sealed class PetScenario(ApiFixture fixture) : ScenarioTest(fixture)
{
    [SqlFact]
    public async Task Owner_keeps_a_pet_record_and_shares_it()
    {
        var owner = await SignUpAsync("owner");
        var friend = await SignUpAsync("friend");
        var stranger = await SignUpAsync("stranger");

        Api.Note("Pet");
        await Api.PostAsync("/api/pets", new { name = "", species = "Bird" }, owner.Token);
        await Api.GetAsync("/api/pets");
        var created = await Api.PostAsync("/api/pets", new
        {
            name = "Milo", species = "Dog", breed = "Poodle", gender = "Male", isNeutered = "Yes", color = "Brown",
            dateOfBirth = "2022-01-15", isBirthDateEstimated = true,
            avatarUrl = "https://cdn.test/milo.png", avatarCloudinaryPublicId = "pets/milo"
        }, owner.Token);
        var pet = $"/api/pets/{Id(created, "petId")}";
        await Api.PutAsync(pet, new { name = "Milo B", species = "Dog", avatarUrl = "https://cdn.test/milo2.png", avatarCloudinaryPublicId = "pets/milo2", color = "Dark brown" }, owner.Token);
        await Api.GetAsync(pet, owner.Token);
        await Api.GetAsync(pet, stranger.Token);
        await Api.GetAsync($"/api/pets/{Guid.Parse("aaaaaaaa-0000-0000-0000-000000000001")}", owner.Token);

        Api.Note("Health profile and weight");
        await Api.PostAsync($"{pet}/health-profile", new { currentWeightKg = 5 }, owner.Token);
        await Api.PutAsync($"{pet}/health-profile", new { currentWeightKg = 5.5, allergies = "Chicken", chronicConditions = "Asthma", microchipNumber = "123" }, owner.Token);
        await Api.PostAsync($"{pet}/weight-logs", new { weightKg = 6.2, measuredAt = "2026-01-10T08:00:00Z", source = "Home", note = "After meal" }, owner.Token);
        var weight = await Api.PostAsync($"{pet}/weight-logs", new { weightKg = 6.4, measuredAt = "2026-02-10T08:00:00Z" }, owner.Token);
        await Api.GetAsync($"{pet}/health-profile", owner.Token);
        await Api.GetAsync($"{pet}/weight-logs", owner.Token);
        await Api.DeleteAsync($"{pet}/weight-logs/{Id(weight, "weightLogId")}", owner.Token);

        Api.Note("Photos and avatar");
        var photo = await Api.PostAsync($"{pet}/photos", new { imageUrl = "https://cdn.test/p1.png", cloudinaryPublicId = "pets/p1", caption = "Park", takenAt = "2026-01-05T09:00:00Z" }, owner.Token);
        await Api.PostAsync($"{pet}/photos", new { imageUrl = "https://cdn.test/p2.png", cloudinaryPublicId = "pets/p2", isAvatar = true, takenAt = "2026-01-06T09:00:00Z" }, owner.Token);
        await Api.PatchAsync($"{pet}/avatar", new { photoId = Id(photo, "photoId") }, owner.Token);
        await Api.PutAsync($"{pet}/photos/{Id(photo, "photoId")}", new { caption = "Park again", setAsAvatar = true }, owner.Token);
        await Api.GetAsync(pet, owner.Token);
        await Api.DeleteAsync($"{pet}/photos/{Id(photo, "photoId")}", owner.Token);

        Api.Note("Medical records create reminders");
        var vaccine = await Api.PostAsync($"{pet}/medical-records", new { recordType = "Vaccine", title = "Rabies", recordDate = "2026-01-02", vetName = "Dr An", clinicName = "PetCare" }, owner.Token);
        await Api.PostAsync($"{pet}/medical-records", new
        {
            recordType = "Medication", title = "Antibiotic", recordDate = "2026-01-03", medicationName = "Amoxi", dosage = "2 times/day",
            startDate = Today.AddDays(1), endDate = Today.AddDays(5)
        }, owner.Token);
        await Api.PutAsync($"{pet}/medical-records/{Id(vaccine, "medicalRecordId")}", new { title = "Rabies booster", attachmentUrl = "https://cdn.test/r.pdf", attachmentCloudinaryPublicId = "records/r" }, owner.Token);
        await Api.GetAsync($"{pet}/medical-records?recordType=Vaccine", owner.Token);
        await Api.GetAsync("/api/reminders", owner.Token);
        await Api.DeleteAsync($"{pet}/medical-records/{Id(vaccine, "medicalRecordId")}", owner.Token);

        Api.Note("Reminders");
        var reminder = await Api.PostAsync("/api/reminders", new
        {
            reminderType = "Grooming", petId = Id(created, "petId"), title = "Bath", message = "Use shampoo",
            remindAt = DateTime.UtcNow.AddDays(3), repeatRule = "{\"frequency\":\"weekly\",\"interval\":1}"
        }, owner.Token);
        await Api.PostAsync($"/api/reminders/{Id(reminder, "reminderId")}/toggle", null, owner.Token);
        await Api.PostAsync($"/api/reminders/{Id(reminder, "reminderId")}/toggle", null, stranger.Token);
        await Api.PostAsync($"/api/reminders/{Id(reminder, "reminderId")}/dismiss", null, owner.Token);
        await Api.PutAsync("/api/reminders/preferences", new { reminderType = "Vaccine", isEnabled = false, remindBeforeMinutes = 60, channel = "Push" }, owner.Token);
        await Api.PutAsync("/api/reminders/preferences", new { reminderType = "Vaccine", isEnabled = true, remindBeforeMinutes = 30, channel = "Email" }, owner.Token);
        await Api.GetAsync("/api/reminders/preferences", owner.Token);

        Api.Note("Timeline");
        await Api.GetAsync($"{pet}/timeline?page=1&pageSize=50", owner.Token);
        await Api.GetAsync($"{pet}/timeline?activityType=WeightLog&page=1&pageSize=1", owner.Token);
        string[] recordTypes = ["Vaccine", "Visit", "Medication", "Surgery", "Allergy", "Illness"];
        foreach (var (index, recordType) in recordTypes.Index())
            await Setup.PostAsync($"{pet}/medical-records", new { recordType, title = recordType, recordDate = $"2025-12-0{index + 1}", attachmentUrl = "https://cdn.test/x.pdf" }, owner.Token);
        string[] reminderTypes = ["Vaccine", "Medication", "FollowUp", "Deworming", "Grooming", "WeightTracking", "Custom"];
        foreach (var (index, reminderType) in reminderTypes.Index())
            await Setup.PostAsync("/api/reminders", new { reminderType, petId = Id(created, "petId"), title = reminderType, remindAt = DateTime.UtcNow.AddDays(400 + index) }, owner.Token);
        await Api.GetAsync($"{pet}/timeline?activityType=MedicalRecord&page=1&pageSize=50", owner.Token);
        await Api.GetAsync($"{pet}/timeline?activityType=reminder&page=1&pageSize=8", owner.Token);
        await Api.GetAsync($"{pet}/timeline?fromDate=2025-12-02&toDate=2025-12-06&page=2&pageSize=3", owner.Token);

        Api.Note("Shared access");
        var access = await Api.PostAsync($"{pet}/access", new { userEmail = friend.Email, accessRole = "Viewer" }, owner.Token);
        await Api.PostAsync($"{pet}/access", new { userEmail = friend.Email, accessRole = "Viewer" }, owner.Token);
        await Api.GetAsync("/api/pets", friend.Token);
        await Api.GetAsync(pet, friend.Token);
        await Api.PutAsync(pet, new { name = "Hacked", species = "Dog" }, friend.Token);
        var accessId = Data(access)["accessId"]?.GetValue<string>() ?? Data(access)["petUserAccessId"]!.GetValue<string>();
        await Api.PutAsync($"{pet}/access/{accessId}", new { accessRole = "Editor", expiresAt = DateTime.UtcNow.AddDays(10) }, owner.Token);
        await Api.PutAsync(pet, new { name = "Milo C", species = "Dog" }, friend.Token);
        await Api.GetAsync($"{pet}/access", owner.Token);
        await Api.GetAsync($"{pet}/access", friend.Token);
        await Api.DeleteAsync($"{pet}/access/{accessId}", owner.Token);
        await Api.GetAsync(pet, friend.Token);

        Api.Note("Health share codes");
        var share = await Api.PostAsync($"{pet}/health-shares", new { scope = "FullHealthProfile", accessMode = "OneTime", note = "For the clinic" }, owner.Token);
        await Api.PostAsync($"{pet}/health-shares", new { scope = "ClinicVisit", accessMode = "Temporary", expiresAt = DateTime.UtcNow.AddDays(30) }, owner.Token);
        await Api.GetAsync($"{pet}/health-shares", owner.Token);
        var shareId = Data(share)["shareTokenId"]!.GetValue<string>();
        await Api.DeleteAsync($"{pet}/health-shares/{shareId}", owner.Token);
        await Api.GetAsync($"{pet}/health-shares", owner.Token);

        Api.Note("Data for the AI service");
        var key = ("X-Api-Key", PetOmiApiFactory.InternalApiKey);
        await Api.SendAsync(HttpMethod.Get, $"/internal/ai{pet[4..]}/basic-context", null, null, key);
        await Api.SendAsync(HttpMethod.Get, $"/internal/ai{pet[4..]}/medical-summary", null, null, key);
        await Api.GetAsync($"/internal/ai{pet[4..]}/basic-context");

        Api.Note("Deletion");
        await Api.DeleteAsync(pet, stranger.Token);
        await Api.DeleteAsync(pet, owner.Token);
        await Api.GetAsync("/api/pets", owner.Token);

        Api.Note("Images deleted: " + string.Join(", ", Fixture.Factory.Cloudinary.DeletedPublicIds));
        Snapshot.Verify("pet", Api.Transcript);
    }
}
