using FluentValidation;

namespace PetOmiPlatform.Application.Features.Pet.Validation;

/// <summary>The rules for what an owner enters about a pet, on creation and on every update.</summary>
internal static class PetRules
{
    // Hệ thống chỉ hỗ trợ chó và mèo.
    private static readonly string[] Species = ["Dog", "Cat"];
    private static readonly string[] Genders = ["Male", "Female", "Unknown"];
    private static readonly string[] NeuteredValues = ["Yes", "No", "Unknown"];

    public static void PetName<T>(this IRuleBuilder<T, string?> rule) => rule
        .NotEmpty().WithMessage("Tên thú cưng không được để trống.")
        .MaximumLength(100).WithMessage("Tên thú cưng không được vượt quá 100 ký tự.");

    public static void PetSpecies<T>(this IRuleBuilder<T, string?> rule) => rule
        .NotEmpty().WithMessage("Loài không được để trống.")
        .Must(species => Species.Contains(species))
        .WithMessage("Loài không hợp lệ. Chỉ hỗ trợ: Dog, Cat.");

    public static void PetBreed<T>(this IRuleBuilder<T, string?> rule) => rule
        .MaximumLength(100).WithMessage("Giống không được vượt quá 100 ký tự.");

    public static void PetGender<T>(this IRuleBuilder<T, string?> rule) => rule
        .Must(gender => gender == null || Genders.Contains(gender))
        .WithMessage("Giới tính không hợp lệ. Chỉ chấp nhận: Male, Female, Unknown.");

    public static void PetNeutered<T>(this IRuleBuilder<T, string?> rule) => rule
        .Must(value => value == null || NeuteredValues.Contains(value))
        .WithMessage("Giá trị triệt sản không hợp lệ. Chỉ chấp nhận: Yes, No, Unknown.");

    public static void PetAvatarUrl<T>(this IRuleBuilder<T, string?> rule) => rule
        .MaximumLength(500).WithMessage("URL ảnh đại diện không được vượt quá 500 ký tự.");

    public static void PetColor<T>(this IRuleBuilder<T, string?> rule) => rule
        .MaximumLength(200).WithMessage("Màu lông không được vượt quá 200 ký tự.");
}
