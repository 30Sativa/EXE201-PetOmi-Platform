using System.Net.Http.Headers;
using System.Text.Json.Nodes;
using PetOmiPlatform.IntegrationTests.Infrastructure;

namespace PetOmiPlatform.IntegrationTests.Scenarios;

public sealed class ImageScenario(ApiFixture fixture) : ScenarioTest(fixture)
{
    [SqlFact]
    public async Task Images_are_checked_and_stored_by_purpose()
    {
        var user = await SignUpAsync("photographer");

        Api.Note("Where each kind of image goes, with and without a resource");
        string[] imageTypes = ["pet_photo", "pet_avatar", "clinic_logo", "clinic_license", "inventory_item", "user_avatar", "medical_attachment", "PET_AVATAR"];
        foreach (var imageType in imageTypes)
        {
            await UploadAsync(user, imageType, resourceId: "resource-1");
            await UploadAsync(user, imageType, resourceId: null);
        }

        Api.Note("What is refused");
        await UploadAsync(user, "", "resource-1");
        await UploadAsync(user, "banner", "resource-1");
        await UploadAsync(user, "pet_photo", "resource-1", fileName: "photo.gif");
        await UploadAsync(user, "pet_photo", "resource-1", contentType: "image/gif");
        await UploadAsync(user, "pet_photo", "resource-1", size: 0);
        await UploadAsync(user, "pet_photo", "resource-1", size: 5 * 1024 * 1024 + 1);
        await UploadAsync(null, "pet_photo", "resource-1");

        Api.Note("Only a licence may be a PDF");
        await UploadAsync(user, "clinic_license", "resource-1", "licence.pdf", "application/pdf");
        await UploadAsync(user, "clinic_logo", "resource-1", "logo.pdf", "application/pdf");

        Api.Note("Deleting");
        await Api.DeleteAsync("/api/images", user.Token);
        await Api.DeleteAsync("/api/images?publicId=pets/resource-1/photos/x", user.Token);
        Api.Note($"Deleted: {string.Join(", ", Fixture.Factory.Cloudinary.DeletedPublicIds)}");

        Snapshot.Verify("images", Api.Transcript);
    }

    private Task<JsonNode?> UploadAsync(
        Actor? user,
        string imageType,
        string? resourceId,
        string fileName = "photo.png",
        string contentType = "image/png",
        int size = 10)
    {
        var file = new ByteArrayContent(new byte[size]);
        file.Headers.ContentType = new MediaTypeHeaderValue(contentType);
        var form = new MultipartFormDataContent { { file, "File", fileName }, { new StringContent(imageType), "ImageType" } };
        if (resourceId != null)
            form.Add(new StringContent(resourceId), "ResourceId");

        Api.Note($"{fileName} ({contentType}, {size} bytes) as '{imageType}' for {resourceId ?? "no resource"}");
        return Api.SendAsync(HttpMethod.Post, "/api/images", form, user?.Token);
    }
}
