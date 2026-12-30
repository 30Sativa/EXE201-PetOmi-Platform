using FluentValidation;
using PetOmiPlatform.Application.Features.Pet.Command;

namespace PetOmiPlatform.Application.Features.Pet.Validation
{
    public class UpdatePetCommandValidator : AbstractValidator<UpdatePetCommand>
    {
        public UpdatePetCommandValidator()
        {
            RuleFor(x => x.UserId)
                .NotEmpty().WithMessage("UserId không được để trống.");

            RuleFor(x => x.PetId)
                .NotEmpty().WithMessage("PetId không được để trống.");

            RuleFor(x => x.Request.Name).PetName();
            RuleFor(x => x.Request.Species).PetSpecies();
            RuleFor(x => x.Request.Breed).PetBreed();
            RuleFor(x => x.Request.Gender).PetGender();
            RuleFor(x => x.Request.IsNeutered).PetNeutered();
            RuleFor(x => x.Request.AvatarUrl).PetAvatarUrl();
            RuleFor(x => x.Request.Color).PetColor();
        }
    }
}
