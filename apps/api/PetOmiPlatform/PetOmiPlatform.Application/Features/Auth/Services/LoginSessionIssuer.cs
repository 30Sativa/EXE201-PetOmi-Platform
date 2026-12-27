using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Auth.Services;

/// <summary>
/// Opens a session for a user whose identity is already proven: by password, by Google or by
/// a verification link. Each device has one session, and a new login replaces its refresh token.
/// </summary>
public sealed class LoginSessionIssuer(
    IUserDeviceRepository deviceRepository,
    IUserSessionRepository sessionRepository,
    IRefreshTokenRepository refreshTokenRepository,
    IUserRoleRepository userRoleRepository,
    ITokenGenerator tokenGenerator,
    IJwtService jwtService,
    IUnitOfWork unitOfWork)
{
    /// <remarks>Saves everything pending in the unit of work, including changes to <paramref name="user"/>.</remarks>
    public async Task<LoginSession> IssueAsync(
        UserDomain user,
        LoginDevice loginDevice,
        string? ipAddress,
        CancellationToken cancellationToken)
    {
        var device = await FindOrRegisterDeviceAsync(user.Id, loginDevice, cancellationToken);
        var session = await FindOrOpenSessionAsync(user.Id, device.Id, cancellationToken);

        var rawRefreshToken = tokenGenerator.GenerateRefreshToken();
        var refreshToken = RefreshTokenDomain.Create(
            userId: user.Id,
            tokenHash: tokenGenerator.HashToken(rawRefreshToken),
            deviceId: device.Id,
            createdByIp: ipAddress,
            userAgent: loginDevice.UserAgent);
        await refreshTokenRepository.AddAsync(refreshToken);
        await unitOfWork.SaveChangesAsync(cancellationToken); // the session references the token

        session.AssignToken(refreshToken.Id);
        await sessionRepository.UpdateAsync(session);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        var roles = await userRoleRepository.GetRolesByUserIdAsync(user.Id);
        var activeRole = AuthRoleResolver.ResolveDefaultActiveRole(roles);
        return new LoginSession(
            jwtService.GenerateTokenWithRole(user, activeRole),
            rawRefreshToken,
            activeRole,
            roles);
    }

    private async Task<UserDeviceDomain> FindOrRegisterDeviceAsync(
        Guid userId,
        LoginDevice loginDevice,
        CancellationToken cancellationToken)
    {
        var device = await deviceRepository.GetByFingerprintAsync(userId, loginDevice.Fingerprint);
        if (device != null)
        {
            device.EnsureNotBlocked();
            device.UpdateLastLogin(loginDevice.UserAgent);
            await deviceRepository.UpdateAsync(device);
            return device;
        }

        device = UserDeviceDomain.Create(
            userId: userId,
            deviceName: loginDevice.Name,
            deviceType: loginDevice.Type,
            deviceFingerprint: loginDevice.Fingerprint,
            userAgent: loginDevice.UserAgent);
        await deviceRepository.AddAsync(device);
        await unitOfWork.SaveChangesAsync(cancellationToken); // the session references the device
        return device;
    }

    private async Task<UserSessionDomain> FindOrOpenSessionAsync(
        Guid userId,
        Guid deviceId,
        CancellationToken cancellationToken)
    {
        var session = await sessionRepository.GetByUserAndDeviceAsync(userId, deviceId);
        if (session == null)
        {
            session = UserSessionDomain.Create(userId, deviceId);
            await sessionRepository.AddAsync(session);
            await unitOfWork.SaveChangesAsync(cancellationToken); // the token is assigned to a stored session
            return session;
        }

        if (session.RefreshTokenId.HasValue)
        {
            var previousToken = await refreshTokenRepository.GetByIdAsync(session.RefreshTokenId.Value);
            if (previousToken != null)
            {
                previousToken.Revoke();
                await refreshTokenRepository.UpdateAsync(previousToken);
            }
        }

        return session;
    }
}

/// <summary>The device a session belongs to, recognised by its fingerprint.</summary>
public sealed record LoginDevice(string Fingerprint, string Name, string Type, string? UserAgent);

public sealed record LoginSession(string AccessToken, string RefreshToken, string ActiveRole, List<string> Roles);
