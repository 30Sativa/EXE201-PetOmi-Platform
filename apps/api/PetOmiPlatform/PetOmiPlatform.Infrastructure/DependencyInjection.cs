


using System.Text;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.IdentityModel.Tokens;
using PetOmiPlatform.Application.Features.Admin.Interfaces;
using PetOmiPlatform.Application.Features.PetAi.Interfaces;
using PetOmiPlatform.Application.Interfaces;
using PetOmiPlatform.Domain.Interfaces.Repositories;
using PetOmiPlatform.Domain.Interfaces.Services;
using PetOmiPlatform.Infrastructure.BackgroundServices;
using PetOmiPlatform.Infrastructure.Common.Settings;
using PetOmiPlatform.Infrastructure.Persistence.Contexts;
using PetOmiPlatform.Infrastructure.Persistence.Repositories;
using PetOmiPlatform.Infrastructure.Persistence.Repositories.PetAi;
using PetOmiPlatform.Infrastructure.Persistence.UnitOfWork;
using PetOmiPlatform.Infrastructure.Security.Jwt;
using PetOmiPlatform.Infrastructure.Security.PasswordHasher;
using PetOmiPlatform.Infrastructure.Security.Token;
using PetOmiPlatform.Infrastructure.Services;
using Resend;

namespace PetOmiPlatform.Infrastructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddInfrastructure(
            this IServiceCollection services,
            IConfiguration configuration,
            IWebHostEnvironment environment)
        {
            services.AddPersistence(configuration);
            services.AddSignIn(configuration, environment);
            services.AddExternalServices(configuration);
            services.AddBackgroundWork(configuration);

            return services;
        }

        private static void AddPersistence(this IServiceCollection services, IConfiguration configuration)
        {
            services.AddDbContext<PetOmniDbContext>(options =>
                options.UseSqlServer(
                    configuration.GetConnectionString("DefaultConnection")));
            services.AddScoped<IUnitOfWork, UnitOfWork>();

            services.AddScoped<IAppointmentRepository, AppointmentRepository>();
            services.AddScoped<IAuditLogRepository, AuditLogRepository>();
            services.AddScoped<IChatMessageRepository, ChatMessageRepository>();
            services.AddScoped<IChatSubscriptionPaymentRepository, ChatSubscriptionPaymentRepository>();
            services.AddScoped<IChatSubscriptionPlanRepository, ChatSubscriptionPlanRepository>();
            services.AddScoped<IChatSubscriptionReportRepository, ChatSubscriptionReportRepository>();
            services.AddScoped<IChatSubscriptionRepository, ChatSubscriptionRepository>();
            services.AddScoped<IChatSubscriptionVoucherRepository, ChatSubscriptionVoucherRepository>();
            services.AddScoped<IClinicPaymentAccountRepository, ClinicPaymentAccountRepository>();
            services.AddScoped<IClinicRepository, ClinicRepository>();
            services.AddScoped<IClinicReviewRepository, ClinicReviewRepository>();
            services.AddScoped<IClinicServiceRepository, ClinicServiceRepository>();
            services.AddScoped<IConversationRepository, ConversationRepository>();
            services.AddScoped<IDoctorScheduleRepository, DoctorScheduleRepository>();
            services.AddScoped<IEmailVerificationTokenRepository, EmailVerificationTokenRepository>();
            services.AddScoped<IExternalLoginRepository, ExternalLoginRepository>();
            services.AddScoped<IInventoryRepository, InventoryRepository>();
            services.AddScoped<IInvoiceRepository, InvoiceRepository>();
            services.AddScoped<IMedicalExaminationRepository, MedicalExaminationRepository>();
            services.AddScoped<IOrderRepository, OrderRepository>();
            services.AddScoped<IPasswordResetTokenRepository, PasswordResetTokenRepository>();
            services.AddScoped<IPaymentTransactionRepository, PaymentTransactionRepository>();
            services.AddScoped<IPetAiRepository, PetAiRepository>();
            services.AddScoped<IPetHealthProfileRepository, PetHealthProfileRepository>();
            services.AddScoped<IPetHealthShareAccessLogRepository, PetHealthShareAccessLogRepository>();
            services.AddScoped<IPetHealthShareTokenRepository, PetHealthShareTokenRepository>();
            services.AddScoped<IPetMedicalRecordRepository, PetMedicalRecordRepository>();
            services.AddScoped<IPetPhotoRepository, PetPhotoRepository>();
            services.AddScoped<IPetRepository, PetRepository>();
            services.AddScoped<IPetUserAccessRepository, PetUserAccessRepository>();
            services.AddScoped<IPetWeightLogRepository, PetWeightLogRepository>();
            services.AddScoped<IPrescriptionRepository, PrescriptionRepository>();
            services.AddScoped<IReferralRepository, ReferralRepository>();
            services.AddScoped<IRefreshTokenRepository, RefreshTokenRepository>();
            services.AddScoped<IReminderPreferenceRepository, ReminderPreferenceRepository>();
            services.AddScoped<IReminderRepository, ReminderRepository>();
            services.AddScoped<IRoleRepository, RoleRepository>();
            services.AddScoped<ISystemSettingRepository, SystemSettingRepository>();
            services.AddScoped<IUserDeviceRepository, UserDeviceRepository>();
            services.AddScoped<IUserProfileRepository, UserProfileRepository>();
            services.AddScoped<IUserRepository, UserRepository>();
            services.AddScoped<IUserRoleRepository, UserRoleRepository>();
            services.AddScoped<IUserSessionRepository, UserSessionRepository>();
            services.AddScoped<IVetClinicRepository, VetClinicRepository>();
            services.AddScoped<IVetProfileRepository, VetProfileRepository>();
            services.AddScoped<IWebsiteFeedbackRepository, WebsiteFeedbackRepository>();

            services.AddScoped<IAdminUserBehaviorReader, AdminUserBehaviorReader>();
            services.AddScoped<IAdminUserDemographicsReader, AdminUserDemographicsReader>();
        }

        private static void AddSignIn(this IServiceCollection services, IConfiguration configuration, IWebHostEnvironment environment)
        {
            var jwtSection = configuration.GetSection("JwtSettings");
            services.Configure<JwtSettings>(jwtSection);
            var googleSection = configuration.GetSection("Authentication:Google");
            services.Configure<GoogleAuthSettings>(googleSection);

            var jwtSettings = jwtSection.Get<JwtSettings>()!;
            services
                .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
                .AddJwtBearer(options =>
                {
                    options.Events = new JwtBearerEvents
                    {
                        OnMessageReceived = context =>
                        {
                            var accessToken = context.Request.Query["access_token"];
                            var path = context.HttpContext.Request.Path;

                            if (!string.IsNullOrEmpty(accessToken)
                                && path.StartsWithSegments("/hubs"))
                            {
                                context.Token = accessToken;
                            }

                            return Task.CompletedTask;
                        }
                    };

                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer           = true,
                        ValidateAudience         = true,
                        ValidateLifetime         = true,
                        ValidateIssuerSigningKey  = true,
                        ValidIssuer              = jwtSettings.Issuer,
                        ValidAudience            = jwtSettings.Audience,
                        IssuerSigningKey         = new SymmetricSecurityKey(
                            Encoding.UTF8.GetBytes(jwtSettings.Secret))
                    };
                })
                .AddCookie(GoogleAuthSettings.ExternalCookieScheme, options =>
                {
                    options.Cookie.Name = "PetOmi.Google.External";
                    options.ExpireTimeSpan = TimeSpan.FromMinutes(5);
                    options.SlidingExpiration = false;
                    options.Cookie.SameSite = SameSiteMode.Lax;
                    options.Cookie.SecurePolicy = environment.IsProduction()
                        ? CookieSecurePolicy.Always
                        : CookieSecurePolicy.SameAsRequest;
                })
                .AddGoogle(GoogleDefaults.AuthenticationScheme, options =>
                {
                    var googleSettings = googleSection.Get<GoogleAuthSettings>() ?? new GoogleAuthSettings();
                    options.ClientId = googleSettings.ClientId ?? string.Empty;
                    options.ClientSecret = googleSettings.ClientSecret ?? string.Empty;
                    options.CallbackPath = "/api/auth/google/signin";
                    options.SignInScheme = GoogleAuthSettings.ExternalCookieScheme;
                    options.SaveTokens = true;
                    options.CorrelationCookie.SameSite = SameSiteMode.Lax;
                    options.CorrelationCookie.SecurePolicy = environment.IsProduction()
                        ? CookieSecurePolicy.Always
                        : CookieSecurePolicy.SameAsRequest;
                });

            services.AddHttpContextAccessor();
            services.AddScoped<ICurrentUserService, CurrentUserService>();
            services.AddScoped<IJwtService, JwtService>();
            services.AddScoped<IPasswordHasher, BcryptPasswordHasher>();
            services.AddScoped<ITokenGenerator, TokenGenerator>();
            services.AddHttpClient<IGoogleAuthService, GoogleAuthService>();
        }

        private static void AddExternalServices(this IServiceCollection services, IConfiguration configuration)
        {
            services.Configure<CloudinarySettings>(configuration.GetSection("Cloudinary"));
            services.AddScoped<ICloudinaryService, CloudinaryService>();

            services.Configure<SePaySettings>(configuration.GetSection("SePay"));
            services.AddScoped<ISePayService, SePayService>();

            services.Configure<ResendClientOptions>(options =>
            {
                options.ApiToken = configuration["Resend:ApiKey"] ?? string.Empty;
            });
            services.AddHttpClient();
            services.AddTransient<ResendClient>();
            services.AddScoped<IEmailService, EmailService>();

            services.AddScoped<IPetAvatarService, PetAvatarService>();
            services.AddScoped<IPetCodeGenerator, PetCodeGenerator>();
            services.AddScoped<IShareCodeHasher, ShareCodeHasher>();
        }

        private static void AddBackgroundWork(this IServiceCollection services, IConfiguration configuration)
        {
            // One switch for both services that contact users on their own.
            if (string.Equals(configuration["ReminderProcessor:Enabled"], "true", StringComparison.OrdinalIgnoreCase))
            {
                services.AddHostedService<ReminderProcessorService>();
                services.AddHostedService<AbandonedUpgradeReminderService>();
            }

            services.AddSingleton<IAiTaskQueue, AiTaskQueue>();
            services.AddHttpClient("AiService");
            services.AddHostedService<AiBackgroundService>();

            services.AddHostedService<ChatSubscriptionPaymentExpiryService>();
        }
    }
}
