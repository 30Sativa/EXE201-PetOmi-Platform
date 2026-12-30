using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Admin.Command;
using PetOmiPlatform.Application.Features.Admin.DTOs.Response;
using PetOmiPlatform.Application.Features.Admin.Services;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Admin.Handler;

public class ToggleUserStatusCommandHandler : IRequestHandler<ToggleUserStatusCommand, AdminUserListResponse>
{
    private readonly IUserRepository _userRepository;
    private readonly AdminUserSummaries _userSummaries;
    private readonly IUnitOfWork _unitOfWork;

    public ToggleUserStatusCommandHandler(
        IUserRepository userRepository,
        AdminUserSummaries userSummaries,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _userSummaries = userSummaries;
        _unitOfWork = unitOfWork;
    }

    public async Task<AdminUserListResponse> Handle(ToggleUserStatusCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(request.TargetUserId)
            ?? throw new NotFoundException("User khong ton tai.");

        if (request.IsActive)
            user.Activate();
        else
            user.Deactivate();

        await _userRepository.UpdateAsync(user);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return await _userSummaries.BuildAsync(user);
    }
}
