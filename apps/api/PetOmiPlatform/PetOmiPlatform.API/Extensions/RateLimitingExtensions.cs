using System.Security.Claims;
using System.Threading.RateLimiting;
using PetOmiPlatform.API.Common;

namespace PetOmiPlatform.API.Extensions;

public static class RateLimitingExtensions
{
    public const string AuthPolicy = "AuthPolicy";
    public const string HealthShareResolve = "HealthShareResolve";

    public static IServiceCollection AddApiRateLimiting(this IServiceCollection services)
    {
        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            options.OnRejected = async (context, cancellationToken) =>
                await context.HttpContext.Response.WriteFailureAsync(
                    StatusCodes.Status429TooManyRequests,
                    ["Quá nhiều yêu cầu. Vui lòng chờ một phút rồi thử lại."],
                    cancellationToken);

            // Giới hạn 10 request/phút theo IP cho các endpoint xác thực
            options.AddPolicy(AuthPolicy, httpContext =>
                RateLimitPartition.GetFixedWindowLimiter(
                    httpContext.Connection.RemoteIpAddress?.ToString() ?? "anon",
                    _ => TenPerMinute()));

            options.AddPolicy(HealthShareResolve, httpContext =>
            {
                var clinicId = httpContext.Request.RouteValues["clinicId"]?.ToString() ?? "unknown-clinic";
                var userId = httpContext.User.FindFirstValue(ClaimTypes.NameIdentifier)
                    ?? httpContext.User.FindFirstValue("sub")
                    ?? "anonymous";
                var ipAddress = httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown-ip";
                var partitionKey = $"{clinicId}:{userId}:{ipAddress}";

                return RateLimitPartition.GetFixedWindowLimiter(partitionKey, _ => TenPerMinute());
            });
        });

        return services;
    }

    private static FixedWindowRateLimiterOptions TenPerMinute() => new()
    {
        PermitLimit = 10,
        Window = TimeSpan.FromMinutes(1),
        QueueLimit = 0,
        QueueProcessingOrder = QueueProcessingOrder.OldestFirst
    };
}
