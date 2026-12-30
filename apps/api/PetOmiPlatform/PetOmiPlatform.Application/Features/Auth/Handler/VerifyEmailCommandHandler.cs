using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Auth.Command;
using PetOmiPlatform.Application.Features.Auth.DTOs.Response;
using PetOmiPlatform.Application.Features.Auth.Services;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Interfaces.Repositories;

namespace PetOmiPlatform.Application.Features.Auth.Handler
{
    public class VerifyEmailCommandHandler : IRequestHandler<VerifyEmailCommand, VerifyEmailResponse>
    {
        private readonly IEmailVerificationTokenRepository _tokenRepository;
        private readonly IUserRepository _userRepository;
        private readonly ITokenGenerator _tokenGenerator;
        private readonly LoginSessionIssuer _sessionIssuer;

        public VerifyEmailCommandHandler(
            IEmailVerificationTokenRepository tokenRepository,
            IUserRepository userRepository,
            ITokenGenerator tokenGenerator,
            LoginSessionIssuer sessionIssuer)
        {
            _tokenRepository = tokenRepository;
            _userRepository = userRepository;
            _tokenGenerator = tokenGenerator;
            _sessionIssuer = sessionIssuer;
        }

        public async Task<VerifyEmailResponse> Handle(VerifyEmailCommand request, CancellationToken cancellationToken)
        {
            var decodedToken = Uri.UnescapeDataString(request.Token);
            var hashToken = _tokenGenerator.HashToken(decodedToken);
            var token = await _tokenRepository.GetByTokenAsync(hashToken)
                ?? throw new NotFoundException("Token không hợp lệ.");

            token.EnsureValid();

            var user = await _userRepository.GetByIdAsync(token.UserId)
                ?? throw new NotFoundException("User không tồn tại.");

            user.VerifyEmail();
            token.MarkAsUsed();

            await _userRepository.UpdateAsync(user);
            await _tokenRepository.UpdateAsync(token);

            // The link may be opened anywhere, so the session gets a device of its own.
            var session = await _sessionIssuer.IssueAsync(
                user,
                new LoginDevice(
                    Fingerprint: $"email-verify-{Guid.NewGuid()}",
                    Name: "Email Verification",
                    Type: "web",
                    UserAgent: "Email Verification Flow"),
                ipAddress: "127.0.0.1",
                cancellationToken);

            return new VerifyEmailResponse
            {
                AccessToken = session.AccessToken,
                RefreshToken = session.RefreshToken,
                ActiveRole = session.ActiveRole,
                Roles = session.Roles,
                Email = user.Email.Value,
                IsProfileCompleted = user.IsProfileCompleted,
                Message = user.IsProfileCompleted
                    ? "Xác minh email thành công."
                    : "Xác minh email thành công. Vui lòng hoàn thiện hồ sơ."
            };
        }
    }
}
