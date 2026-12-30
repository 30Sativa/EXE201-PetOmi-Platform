using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Auth.Command;
using PetOmiPlatform.Application.Features.Auth.DTOs.Response;
using PetOmiPlatform.Application.Features.Auth.Services;
using PetOmiPlatform.Domain.Interfaces.Repositories;
using PetOmiPlatform.Domain.Interfaces.Services;
using PetOmiPlatform.Domain.ValueObjects;

namespace PetOmiPlatform.Application.Features.Auth.Handler
{
    public class LoginCommandHandler : IRequestHandler<LoginCommand, LoginResponse>
    {
        private readonly IUserRepository _userRepository;
        private readonly IPasswordHasher _passwordHasher;
        private readonly LoginSessionIssuer _sessionIssuer;

        public LoginCommandHandler(
            IUserRepository userRepository,
            IPasswordHasher passwordHasher,
            LoginSessionIssuer sessionIssuer)
        {
            _userRepository = userRepository;
            _passwordHasher = passwordHasher;
            _sessionIssuer = sessionIssuer;
        }

        public async Task<LoginResponse> Handle(LoginCommand request, CancellationToken cancellationToken)
        {
            var user = await _userRepository.GetByEmailAsync(new Email(request.Request.Email))
                ?? throw new UnauthorizedException("Email hoặc mật khẩu không đúng.");

            user.ValidateLogin(request.Request.Password, _passwordHasher);
            await _userRepository.UpdateAsync(user);

            var session = await _sessionIssuer.IssueAsync(
                user,
                new LoginDevice(
                    request.Request.DeviceFingerprint,
                    request.Request.DeviceName,
                    request.Request.DeviceType,
                    request.UserAgent),
                request.IpAddress,
                cancellationToken);

            return new LoginResponse
            {
                AccessToken = session.AccessToken,
                RefreshToken = session.RefreshToken,
                ActiveRole = session.ActiveRole,
                Roles = session.Roles,
                UserId = user.Id,
                Email = user.Email.Value,
                IsProfileCompleted = user.IsProfileCompleted
            };
        }
    }
}
