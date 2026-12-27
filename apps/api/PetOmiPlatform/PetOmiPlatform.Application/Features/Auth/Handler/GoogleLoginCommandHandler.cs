using MediatR;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Application.Features.Auth.Command;
using PetOmiPlatform.Application.Features.Auth.DTOs.Response;
using PetOmiPlatform.Application.Features.Auth.Services;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Common.Constants;
using PetOmiPlatform.Domain.Entities;
using PetOmiPlatform.Domain.Interfaces.Repositories;
using PetOmiPlatform.Domain.ValueObjects;

namespace PetOmiPlatform.Application.Features.Auth.Handler
{
    public class GoogleLoginCommandHandler : IRequestHandler<GoogleLoginCommand, LoginResponse>
    {
        private readonly IGoogleAuthService _googleAuthService;
        private readonly IUserRepository _userRepository;
        private readonly IExternalLoginRepository _externalLoginRepository;
        private readonly IUserRoleRepository _userRoleRepository;
        private readonly ITokenGenerator _tokenGenerator;
        private readonly LoginSessionIssuer _sessionIssuer;
        private readonly IUnitOfWork _unitOfWork;

        public GoogleLoginCommandHandler(
            IGoogleAuthService googleAuthService,
            IUserRepository userRepository,
            IExternalLoginRepository externalLoginRepository,
            IUserRoleRepository userRoleRepository,
            ITokenGenerator tokenGenerator,
            LoginSessionIssuer sessionIssuer,
            IUnitOfWork unitOfWork)
        {
            _googleAuthService = googleAuthService;
            _userRepository = userRepository;
            _externalLoginRepository = externalLoginRepository;
            _userRoleRepository = userRoleRepository;
            _tokenGenerator = tokenGenerator;
            _sessionIssuer = sessionIssuer;
            _unitOfWork = unitOfWork;
        }

        public async Task<LoginResponse> Handle(
            GoogleLoginCommand command,
            CancellationToken cancellationToken)
        {
            // 1. Lấy thông tin user từ Google
            var googleUser = await _googleAuthService.GetUserInfoAsync(command.AccessToken);
            if (!googleUser.EmailVerified)
                throw new UnauthorizedException("Google chưa xác minh email của tài khoản này.");

            var googleEmail = new Email(googleUser.Email);

            // 2. Check ExternalLogin đã tồn tại chưa
            var existingUserId = await _externalLoginRepository
                .GetUserIdByProviderAsync("Google", googleUser.ProviderKey);

            UserDomain user;
            var requiresPasswordSetup = false;

            if (existingUserId.HasValue)
            {
                // 3a. Đã có → load user lên
                user = await _userRepository.GetByIdAsync(existingUserId.Value)
                    ?? throw new NotFoundException("Không tìm thấy tài khoản.");
                VerifyMatchingGoogleEmail(user, googleEmail);
                requiresPasswordSetup = !user.HasPassword;
            }
            else
            {
                // 3b. Chưa có → tạo User mới
                // Kiểm tra email đã tồn tại chưa (user đã register bằng password)
                var existingUser = await _userRepository.GetByNormalizedEmail(googleEmail.NormalizedValue);

                if (existingUser != null)
                {
                    // Email đã tồn tại → link ExternalLogin vào account cũ
                    user = existingUser;
                    VerifyMatchingGoogleEmail(user, googleEmail);
                    requiresPasswordSetup = !user.HasPassword;
                }
                else
                {
                    // Tạo user mới — không có password (OAuth user)
                    user = UserDomain.CreateWithoutPassword(googleEmail);
                    await _userRepository.AddAsync(user);
                    requiresPasswordSetup = true;

                    // Auto gán Role Owner
                    await _userRoleRepository.AddAsync(user.Id, RoleConstants.OwnerId);
                }

                // Lưu ExternalLogin
                await _externalLoginRepository.AddAsync(
                    userId: user.Id,
                    provider: "Google",
                    providerKey: googleUser.ProviderKey,
                    email: googleUser.Email
                );

                await _unitOfWork.SaveChangesAsync(cancellationToken);
            }

            user.EnsureCanLogin();
            user.RecordLoginSuccess();
            await _userRepository.UpdateAsync(user);

            var userAgent = string.IsNullOrWhiteSpace(command.UserAgent)
                ? "Unknown"
                : command.UserAgent;
            // Bao gồm user.Id để tránh va chạm fingerprint giữa các user cùng IP/UA
            var deviceFingerprint = "google-oauth:" + _tokenGenerator.HashToken(
                $"{user.Id}:{userAgent}|{command.IpAddress ?? "unknown"}");

            var session = await _sessionIssuer.IssueAsync(
                user,
                new LoginDevice(deviceFingerprint, "Google OAuth", "web", userAgent),
                command.IpAddress,
                cancellationToken);

            return new LoginResponse
            {
                AccessToken = session.AccessToken,
                RefreshToken = session.RefreshToken,
                ActiveRole = session.ActiveRole,
                Roles = session.Roles,
                UserId = user.Id,
                Email = user.Email.Value,
                IsProfileCompleted = user.IsProfileCompleted,
                RequiresPasswordSetup = requiresPasswordSetup
            };
        }

        private static void VerifyMatchingGoogleEmail(UserDomain user, Email googleEmail)
        {
            if (user.EmailVerified)
                return;

            if (!string.Equals(
                    user.Email.NormalizedValue,
                    googleEmail.NormalizedValue,
                    StringComparison.Ordinal))
            {
                throw new UnauthorizedException(
                    "Email Google không khớp với email của tài khoản đã liên kết.");
            }

            user.VerifyEmail();
        }
    }
}
