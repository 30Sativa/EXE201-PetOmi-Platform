using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Admin.Command;
using PetOmiPlatform.Application.Features.Admin.DTOs.Response;
using PetOmiPlatform.Application.Features.Admin.Services;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Common.Constants;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Admin.Handler;

public class AssignAdminRoleCommandHandler : IRequestHandler<AssignAdminRoleCommand, AdminUserListResponse>
{
    private readonly IUserRepository _userRepository;
    private readonly IUserRoleRepository _userRoleRepository;
    private readonly AdminUserSummaries _userSummaries;
    private readonly IUnitOfWork _unitOfWork;

    public AssignAdminRoleCommandHandler(
        IUserRepository userRepository,
        IUserRoleRepository userRoleRepository,
        AdminUserSummaries userSummaries,
        IUnitOfWork unitOfWork)
    {
        _userRepository = userRepository;
        _userRoleRepository = userRoleRepository;
        _userSummaries = userSummaries;
        _unitOfWork = unitOfWork;
    }

    public async Task<AdminUserListResponse> Handle(AssignAdminRoleCommand request, CancellationToken cancellationToken)
    {
        var user = await _userRepository.GetByIdAsync(request.TargetUserId)
            ?? throw new NotFoundException("User khong ton tai.");

        await _userRoleRepository.AddIfNotExistsAsync(request.TargetUserId, RoleConstants.AdminId);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return await _userSummaries.BuildAsync(user);
    }
}
