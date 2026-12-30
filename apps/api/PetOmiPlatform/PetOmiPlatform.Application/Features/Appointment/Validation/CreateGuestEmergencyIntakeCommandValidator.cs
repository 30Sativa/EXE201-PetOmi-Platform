using FluentValidation;
using PetOmiPlatform.Application.Features.Appointment.Command;

namespace PetOmiPlatform.Application.Features.Appointment.Validation
{
    public class CreateGuestEmergencyIntakeCommandValidator : AbstractValidator<CreateGuestEmergencyIntakeCommand>
    {
        public CreateGuestEmergencyIntakeCommandValidator()
        {
            RuleFor(x => x.StaffUserId)
                .NotEmpty().WithMessage("StaffUserId is required.");

            RuleFor(x => x.Request).SetValidator(new GuestIntakeRequestValidator());
        }
    }
}
