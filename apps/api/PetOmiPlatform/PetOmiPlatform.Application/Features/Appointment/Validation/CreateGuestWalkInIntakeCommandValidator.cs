using FluentValidation;
using PetOmiPlatform.Application.Features.Appointment.Command;
using PetOmiPlatform.Domain.Common.Enums;

namespace PetOmiPlatform.Application.Features.Appointment.Validation
{
    public class CreateGuestWalkInIntakeCommandValidator : AbstractValidator<CreateGuestWalkInIntakeCommand>
    {
        private static readonly string[] ValidAppointmentTypes = Enum.GetNames(typeof(AppointmentType));

        public CreateGuestWalkInIntakeCommandValidator()
        {
            RuleFor(x => x.StaffUserId)
                .NotEmpty().WithMessage("StaffUserId is required.");

            RuleFor(x => x.Request).SetValidator(new GuestIntakeRequestValidator());

            RuleFor(x => x.Request.AppointmentType)
                .NotEmpty().WithMessage("AppointmentType is required.")
                .Must(type => ValidAppointmentTypes.Contains(type, StringComparer.OrdinalIgnoreCase))
                .WithMessage($"AppointmentType must be one of: {string.Join(", ", ValidAppointmentTypes)}.");
        }
    }
}
