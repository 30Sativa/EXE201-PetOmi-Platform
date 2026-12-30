using PetOmiPlatform.Application.Features.Appointment.DTOs.Request;
using PetOmiPlatform.Application.Features.Pet.Services;
using PetOmiPlatform.Domain.Common.Constants;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;
using PetOmiPlatform.Domain.Interfaces.Services;
using PetOmiPlatform.Domain.ValueObjects;

namespace PetOmiPlatform.Application.Features.Appointment.Services;

/// <summary>Creates the temporary owner account, its profile and the pet for a guest at the front desk.</summary>
public sealed class GuestPatientRegistrar(
    IUserRepository userRepository,
    IUserRoleRepository userRoleRepository,
    IUserProfileRepository userProfileRepository,
    IPetRepository petRepository,
    IPasswordHasher passwordHasher,
    PublicPetCodeIssuer petCodeIssuer)
{
    /// <param name="emailPrefix">Tells walk-in and emergency guests apart in the temporary address.</param>
    public async Task<GuestPatient> RegisterAsync(CreateGuestWalkInIntakeRequest request, string emailPrefix)
    {
        // Random and never shown to anyone: the account exists to hold the pet and the visit.
        var passwordHash = passwordHasher.Hash($"Guest#{Guid.NewGuid():N}!");
        var email = BuildTemporaryEmail(emailPrefix, request.ClinicId, request.OwnerPhone);

        var owner = UserDomain.Create(new Email(email), new PasswordHash(passwordHash));
        await userRepository.AddAsync(owner);
        await userRoleRepository.AddIfNotExistsAsync(owner.Id, RoleConstants.OwnerId);

        await userProfileRepository.AddAsync(UserProfileDomain.Create(
            userId: owner.Id,
            fullName: request.OwnerFullName,
            phone: request.OwnerPhone,
            avatarUrl: null,
            avatarCloudinaryPublicId: null,
            dateOfBirth: null,
            gender: null,
            address: request.OwnerAddress));

        var pet = PetDomain.Create(
            ownerUserId: owner.Id,
            publicPetCode: await petCodeIssuer.IssueAsync(),
            name: request.PetName,
            species: request.PetSpecies,
            breed: request.PetBreed,
            gender: request.PetGender,
            dateOfBirth: request.PetDateOfBirth,
            isBirthDateEstimated: request.IsPetBirthDateEstimated,
            avatarUrl: null,
            avatarCloudinaryPublicId: null);
        await petRepository.AddAsync(pet);

        return new GuestPatient(owner, pet);
    }

    private static string BuildTemporaryEmail(string prefix, Guid clinicId, string ownerPhone)
    {
        var phoneDigits = new string(ownerPhone.Where(char.IsDigit).ToArray());
        if (string.IsNullOrWhiteSpace(phoneDigits))
            phoneDigits = "nop";

        var shortPhone = phoneDigits.Length > 6 ? phoneDigits[^6..] : phoneDigits;
        var clinicPart = clinicId.ToString("N")[..8];
        var randomPart = Guid.NewGuid().ToString("N")[..6];
        return $"{prefix}+{clinicPart}.{shortPhone}.{DateTime.UtcNow:yyyyMMddHHmmss}.{randomPart}@guest.petomi.local";
    }
}

/// <summary>The temporary owner account and the pet created for a guest without an account.</summary>
public sealed record GuestPatient(UserDomain Owner, PetDomain Pet);
