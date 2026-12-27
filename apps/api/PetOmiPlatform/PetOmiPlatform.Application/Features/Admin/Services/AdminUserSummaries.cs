using PetOmiPlatform.Application.Features.Admin.DTOs.Response;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Admin.Services;

/// <summary>Combines accounts with their profile and roles for the admin pages.</summary>
public sealed class AdminUserSummaries(
    IUserRoleRepository userRoleRepository,
    IUserProfileRepository userProfileRepository)
{
    public async Task<AdminUserListResponse> BuildAsync(UserDomain user) => (await BuildAsync([user])).Single();

    /// <summary>Takes two queries however many users there are.</summary>
    public async Task<List<AdminUserListResponse>> BuildAsync(IReadOnlyCollection<UserDomain> users)
    {
        var userIds = users.Select(user => user.Id).ToList();
        var rolesByUserId = await userRoleRepository.GetRolesByUserIdsAsync(userIds);
        var profilesByUserId = await userProfileRepository.GetByUserIdsAsync(userIds);

        return users.Select(user =>
        {
            var profile = profilesByUserId.GetValueOrDefault(user.Id);
            return new AdminUserListResponse
            {
                UserId = user.Id,
                Email = user.Email.Value,
                FullName = profile?.FullName,
                Phone = profile?.Phone,
                DateOfBirth = profile?.DateOfBirth,
                Address = profile?.Address,
                EmailVerified = user.EmailVerified,
                IsActive = user.IsActive,
                IsProfileCompleted = user.IsProfileCompleted,
                CreatedAt = user.CreatedAt,
                LastLoginAt = user.LastLoginAt,
                Roles = rolesByUserId.GetValueOrDefault(user.Id, [])
            };
        }).ToList();
    }
}
