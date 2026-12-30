using MediatR;
using PetOmiPlatform.Application.Features.Admin.DTOs.Response;
using PetOmiPlatform.Application.Features.Admin.Query;
using PetOmiPlatform.Application.Features.Admin.Services;
using PetOmiPlatform.Application.Features.Clinic.Mappers;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Admin.Handler;

public class GetAdminAlertsQueryHandler : IRequestHandler<GetAdminAlertsQuery, AdminAlertsResponse>
{
    private readonly IClinicRepository _clinicRepository;
    private readonly IUserRepository _userRepository;
    private readonly AdminUserSummaries _userSummaries;

    public GetAdminAlertsQueryHandler(
        IClinicRepository clinicRepository,
        IUserRepository userRepository,
        AdminUserSummaries userSummaries)
    {
        _clinicRepository = clinicRepository;
        _userRepository = userRepository;
        _userSummaries = userSummaries;
    }

    public async Task<AdminAlertsResponse> Handle(GetAdminAlertsQuery request, CancellationToken cancellationToken)
    {
        var maxItems = Math.Clamp(request.MaxItems, 1, 100);

        var pendingClinics = (await _clinicRepository.GetByStatusAsync("Pending", 1, maxItems)).ToList();
        var (inactiveUsers, _) = await _userRepository.GetAdminPagedAsync(null, false, null, 1, maxItems);
        var (unverifiedCandidates, _) = await _userRepository.GetAdminPagedAsync(null, null, null, 1, Math.Max(maxItems * 4, 100));

        var inactiveUserDtos = await _userSummaries.BuildAsync(inactiveUsers);
        var unverifiedUsers = unverifiedCandidates.Where(u => !u.EmailVerified).Take(maxItems).ToList();
        var unverifiedUserDtos = await _userSummaries.BuildAsync(unverifiedUsers);

        var items = new List<AdminAlertItemResponse>();

        foreach (var clinic in pendingClinics)
        {
            items.Add(new AdminAlertItemResponse
            {
                AlertId = $"clinic-{clinic.Id}",
                Type = "pending_clinic",
                Severity = "high",
                Title = $"Phong kham cho duyet: {clinic.ClinicName}",
                Description = clinic.Address ?? "Khong co dia chi",
                Timestamp = clinic.CreatedAt,
                Clinic = clinic.ToListItem()
            });
        }

        foreach (var user in inactiveUserDtos)
        {
            items.Add(new AdminAlertItemResponse
            {
                AlertId = $"inactive-{user.UserId}",
                Type = "inactive_user",
                Severity = "medium",
                Title = $"Tai khoan bi khoa: {user.FullName ?? user.Email}",
                Description = user.Email,
                Timestamp = user.CreatedAt,
                User = user
            });
        }

        foreach (var user in unverifiedUserDtos)
        {
            items.Add(new AdminAlertItemResponse
            {
                AlertId = $"unverified-{user.UserId}",
                Type = "unverified_user",
                Severity = "low",
                Title = $"Tai khoan chua xac thuc: {user.FullName ?? user.Email}",
                Description = user.Email,
                Timestamp = user.CreatedAt,
                User = user
            });
        }

        var highCount = await _clinicRepository.CountByStatusAsync("Pending");
        var mediumCount = await _userRepository.CountByIsActiveAsync(false);
        var lowCount = await _userRepository.CountByEmailVerifiedAsync(false);

        return new AdminAlertsResponse
        {
            Items = items
                .OrderBy(i => GetSeverityOrder(i.Severity))
                .ThenByDescending(i => i.Timestamp)
                .ToList(),
            Stats = new AdminAlertStatsResponse
            {
                High = highCount,
                Medium = mediumCount,
                Low = lowCount,
                Total = highCount + mediumCount + lowCount
            }
        };
    }

    private static int GetSeverityOrder(string severity)
    {
        return severity switch
        {
            "high" => 0,
            "medium" => 1,
            _ => 2
        };
    }
}
