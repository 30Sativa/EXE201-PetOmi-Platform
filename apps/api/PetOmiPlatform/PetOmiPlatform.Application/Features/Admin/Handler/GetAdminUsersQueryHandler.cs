using MediatR;
using PetOmiPlatform.Application.Common.Models;
using PetOmiPlatform.Application.Features.Admin.DTOs.Response;
using PetOmiPlatform.Application.Features.Admin.Query;
using PetOmiPlatform.Application.Features.Admin.Services;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Admin.Handler;

public class GetAdminUsersQueryHandler : IRequestHandler<GetAdminUsersQuery, PagedData<AdminUserListResponse>>
{
    private readonly IUserRepository _userRepository;
    private readonly AdminUserSummaries _userSummaries;

    public GetAdminUsersQueryHandler(
        IUserRepository userRepository,
        AdminUserSummaries userSummaries)
    {
        _userRepository = userRepository;
        _userSummaries = userSummaries;
    }

    public async Task<PagedData<AdminUserListResponse>> Handle(GetAdminUsersQuery request, CancellationToken cancellationToken)
    {
        var (users, total) = await _userRepository.GetAdminPagedAsync(
            request.Search, request.IsActive, request.Role, request.Page, request.PageSize);

        return new PagedData<AdminUserListResponse>
        {
            Items = await _userSummaries.BuildAsync(users),
            Meta = new PaginationMeta<AdminUserListResponse>
            {
                PageNumber = request.Page,
                PageSize = request.PageSize,
                TotalRecords = total
            }
        };
    }
}
