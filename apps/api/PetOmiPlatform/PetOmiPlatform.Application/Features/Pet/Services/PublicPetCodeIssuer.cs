using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Domain.Interfaces.Repositories;
using PetOmiPlatform.Domain.Interfaces.Services;

namespace PetOmiPlatform.Application.Features.Pet.Services;

/// <summary>Finds a public pet code that no other pet uses.</summary>
public sealed class PublicPetCodeIssuer(IPetCodeGenerator codeGenerator, IPetRepository petRepository)
{
    private const int MaxAttempts = 10;

    public async Task<string> IssueAsync()
    {
        for (var attempt = 0; attempt < MaxAttempts; attempt++)
        {
            var code = codeGenerator.GeneratePublicPetCode();
            if (!await petRepository.PublicPetCodeExistsAsync(code))
                return code;
        }

        throw new ConflictException("Không thể tạo mã định danh thú cưng. Vui lòng thử lại.");
    }
}
