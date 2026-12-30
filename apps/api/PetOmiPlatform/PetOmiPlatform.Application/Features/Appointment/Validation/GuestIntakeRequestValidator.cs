using FluentValidation;
using PetOmiPlatform.Application.Features.Appointment.DTOs.Request;

namespace PetOmiPlatform.Application.Features.Appointment.Validation;

/// <summary>What every guest at the front desk has to provide, whatever the reason of the visit.</summary>
public class GuestIntakeRequestValidator : AbstractValidator<CreateGuestWalkInIntakeRequest>
{
    private static readonly string[] ValidPetSpecies = { "Dog", "Cat" };
    private static readonly string[] ValidPetGenders = { "Male", "Female", "Unknown" };

    public GuestIntakeRequestValidator()
    {
        RuleFor(x => x.ClinicId)
            .NotEmpty().WithMessage("ClinicId is required.");

        RuleFor(x => x.OwnerFullName)
            .NotEmpty().WithMessage("OwnerFullName is required.")
            .MaximumLength(150).WithMessage("OwnerFullName must be at most 150 characters.");

        RuleFor(x => x.OwnerPhone)
            .NotEmpty().WithMessage("OwnerPhone is required.")
            .MaximumLength(30).WithMessage("OwnerPhone must be at most 30 characters.");

        RuleFor(x => x.OwnerAddress)
            .MaximumLength(300).WithMessage("OwnerAddress must be at most 300 characters.")
            .When(x => !string.IsNullOrWhiteSpace(x.OwnerAddress));

        RuleFor(x => x.PetName)
            .NotEmpty().WithMessage("PetName is required.")
            .MaximumLength(100).WithMessage("PetName must be at most 100 characters.");

        RuleFor(x => x.PetSpecies)
            .NotEmpty().WithMessage("PetSpecies is required.")
            .Must(species => ValidPetSpecies.Contains(species))
            .WithMessage("PetSpecies must be Dog or Cat.");

        RuleFor(x => x.PetBreed)
            .MaximumLength(100).WithMessage("PetBreed must be at most 100 characters.")
            .When(x => !string.IsNullOrWhiteSpace(x.PetBreed));

        RuleFor(x => x.PetGender)
            .Must(gender => string.IsNullOrWhiteSpace(gender) || ValidPetGenders.Contains(gender))
            .WithMessage("PetGender must be Male, Female or Unknown.");

        RuleFor(x => x.PetDateOfBirth)
            .LessThanOrEqualTo(DateOnly.FromDateTime(DateTime.UtcNow))
            .WithMessage("PetDateOfBirth cannot be in the future.")
            .When(x => x.PetDateOfBirth.HasValue);

        RuleFor(x => x.AppointmentDate)
            .GreaterThanOrEqualTo(DateOnly.FromDateTime(DateTime.UtcNow))
            .WithMessage("AppointmentDate cannot be in the past.");

        RuleFor(x => x.EndTime)
            .GreaterThan(x => x.StartTime)
            .WithMessage("EndTime must be later than StartTime.");
    }
}
