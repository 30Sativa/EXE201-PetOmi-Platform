using PetOmiPlatform.API.Common.Images;

namespace PetOmiPlatform.UnitTests.Api;

public sealed class ImageKindTests
{
    private static readonly Guid User = Guid.Parse("aaaaaaaa-0000-0000-0000-000000000001");

    [Theory]
    [InlineData("pet_photo", "42", "pets/42/photos")]
    [InlineData("PET_AVATAR", "42", "pets/42/avatar")]
    [InlineData("pet_avatar", null, "pets/pending/aaaaaaaa-0000-0000-0000-000000000001/avatar")]
    [InlineData("user_avatar", null, "users/aaaaaaaa-0000-0000-0000-000000000001/avatar")]
    [InlineData("pet_photo", " ", null)]
    public void Each_kind_has_its_folder(string kind, string? resourceId, string? folder) =>
        Assert.Equal(folder, ImageKind.Find(kind)!.FolderFor(resourceId, User));

    [Fact]
    public void Other_kinds_do_not_exist() => Assert.Null(ImageKind.Find("passport"));
}
