using PetOmiPlatform.IntegrationTests.Infrastructure;

namespace PetOmiPlatform.IntegrationTests.Scenarios;

/// <summary>Every message for requests whose rules are shared; the clients show these texts.</summary>
public sealed class ValidationScenario(ApiFixture fixture) : ScenarioTest(fixture)
{
    [SqlFact]
    public async Task Wrong_input_is_explained()
    {
        var user = await SignUpAsync("typo");
        var clinicId = Guid.Parse("aaaaaaaa-0000-0000-0000-000000000001");
        var tomorrow = Today.AddDays(1);

        Api.Note("Guest intake");
        foreach (var kind in new[] { "walk-in", "emergency" })
        {
            var path = $"/api/appointments/{kind}/guest-intake";
            await Api.PostAsync(path, new { ownerFullName = "", ownerPhone = "", petName = "", petSpecies = "", appointmentType = "", appointmentDate = tomorrow, startTime = "09:00:00", endTime = "09:00:00" }, user.Token);
            await Api.PostAsync(path, new
            {
                clinicId, ownerFullName = Long(151), ownerPhone = Long(31), ownerAddress = Long(301), petName = Long(101), petSpecies = "Bird", petBreed = Long(101),
                petGender = "Robot", petDateOfBirth = Today.AddDays(2), appointmentType = "Party", appointmentDate = Today.AddDays(-2), startTime = "09:00:00", endTime = "08:00:00"
            }, user.Token);
            await Api.PostAsync(path, new
            {
                clinicId, ownerFullName = "An", ownerPhone = "090", ownerAddress = " ", petName = "Mun", petSpecies = "dog", petBreed = "", petGender = "",
                appointmentDate = tomorrow, startTime = "09:00:00", endTime = "10:00:00"
            }, user.Token);
        }

        Api.Note("Pet");
        var pet = $"/api/pets/{Id(await Setup.PostAsync("/api/pets", new { name = "Milo", species = "Dog" }, user.Token), "petId")}";
        foreach (var body in new object[]
        {
            new { name = "", species = "" },
            new { name = " ", species = "dog", breed = "", gender = "", isNeutered = "", avatarUrl = "", color = "" },
            new { name = Long(101), species = "Bird", breed = Long(101), gender = "Robot", isNeutered = "Maybe", avatarUrl = Long(501), color = Long(201) }
        })
        {
            await Api.PostAsync("/api/pets", body, user.Token);
            await Api.PutAsync(pet, body, user.Token);
        }
        await Api.PutAsync(pet, new { }, user.Token);

        Snapshot.Verify("validation", Api.Transcript);

        static string Long(int length) => new('x', length);
    }
}
