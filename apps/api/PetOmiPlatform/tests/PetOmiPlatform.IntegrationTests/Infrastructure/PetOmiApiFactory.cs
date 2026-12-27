using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Hosting;
using PetOmiPlatform.Application.Interfaces;

namespace PetOmiPlatform.IntegrationTests.Infrastructure;

/// <summary>
/// The real API with only the outside world replaced: email, Cloudinary, Google, the AI service, connected clients and the background workers.
/// </summary>
public sealed class PetOmiApiFactory(string connectionString) : WebApplicationFactory<Program>
{
    public const string SePayApiKey = "test-sepay-key";
    public const string PlatformAccountNo = "0011223344";
    public const string InternalApiKey = "test-internal-key";

    public FakeEmailService Emails { get; } = new();
    public FakeCloudinaryService Cloudinary { get; } = new();
    public FakeAiService AiService { get; } = new();
    public FakeBroadcaster Broadcasts { get; } = new();

    /// <summary>A missing or wrongly scoped registration stops every test, instead of the first request that needs it.</summary>
    protected override IHost CreateHost(IHostBuilder builder) =>
        base.CreateHost(builder.UseDefaultServiceProvider(options =>
        {
            options.ValidateOnBuild = true;
            options.ValidateScopes = true;
        }));

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // Not "Development": that environment would load the developer's user secrets.
        builder.UseEnvironment("Testing");

        builder.UseSetting("ConnectionStrings:DefaultConnection", connectionString);
        builder.UseSetting("JwtSettings:Secret", "integration-tests-signing-secret-0123456789-0123456789");
        builder.UseSetting("JwtSettings:Issuer", "PetOmiPlatform");
        builder.UseSetting("JwtSettings:Audience", "PetOmiPlatform");
        builder.UseSetting("JwtSettings:ExpiryMinutes", "15");
        builder.UseSetting("Authentication:Google:ClientId", "test");
        builder.UseSetting("Authentication:Google:ClientSecret", "test");
        builder.UseSetting("Resend:ApiKey", "test");
        builder.UseSetting("SePay:WebhookApiKey", SePayApiKey);
        builder.UseSetting("SePay:RequireHmacSignature", "false");
        builder.UseSetting("SePay:PlatformBankAccountNo", PlatformAccountNo);
        builder.UseSetting("SePay:PlatformBankCode", "TPB");
        builder.UseSetting("AiService:BaseUrl", FakeAiService.BaseUrl);
        builder.UseSetting("AiService:WebhookBaseUrl", "https://localhost");
        builder.UseSetting("AiService:WebhookSecret", InternalApiKey);
        builder.UseSetting("AiService:ApiKey", InternalApiKey);
        builder.UseSetting("ReminderProcessor:Enabled", "false");
        builder.UseSetting("FrontendUrl", "https://web.test");
        builder.UseSetting("EnableSwagger", "true");
        builder.UseSetting("Logging:LogLevel:Default", "None");
        builder.UseSetting("Logging:LogLevel:Microsoft.AspNetCore", "None");

        builder.ConfigureServices(services =>
        {
            services.RemoveAll<IHostedService>();
            services.AddHttpClient("AiService")
                .ConfigurePrimaryHttpMessageHandler(() => AiService.CreateHandler(Server.CreateHandler));
            services.Replace(ServiceDescriptor.Singleton<IEmailService>(Emails));
            services.Replace(ServiceDescriptor.Singleton<ICloudinaryService>(Cloudinary));
            services.Replace(ServiceDescriptor.Singleton<IChatResponseBroadcaster>(Broadcasts));
            services.Replace(ServiceDescriptor.Singleton<INotificationBroadcaster>(Broadcasts));
            services.Replace(ServiceDescriptor.Singleton<IGoogleAuthService>(new FakeGoogleAuthService()));
        });
    }
}
