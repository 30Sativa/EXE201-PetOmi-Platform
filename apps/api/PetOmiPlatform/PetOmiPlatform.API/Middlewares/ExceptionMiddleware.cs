using PetOmiPlatform.API.Common;
using PetOmiPlatform.Application.Exceptions;
using PetOmiPlatform.Domain.Exceptions;

namespace PetOmiPlatform.API.Middlewares
{
    public class ExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<ExceptionMiddleware> _logger;

        public ExceptionMiddleware(
            RequestDelegate next,
            ILogger<ExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (Exception ex)
            {
                var statusCode = GetStatusCode(ex);
                List<string> errors = ex switch
                {
                    ValidationException validation => validation.Errors.ToList(),
                    _ when statusCode == StatusCodes.Status500InternalServerError => ["An unexpected error occurred"],
                    _ => [ex.Message]
                };

                // Chỉ log Error với lỗi server, Warning với lỗi client
                if (statusCode == StatusCodes.Status500InternalServerError)
                    _logger.LogError(ex, "Unhandled exception occurred");
                else
                    _logger.LogWarning("Client error {StatusCode}: {Errors}", statusCode, string.Join("; ", errors));

                await context.Response.WriteFailureAsync(statusCode, errors);
            }
        }

        private static int GetStatusCode(Exception ex) => ex switch
        {
            NotFoundException => StatusCodes.Status404NotFound,
            ValidationException => StatusCodes.Status400BadRequest,
            ForbiddenException => StatusCodes.Status403Forbidden,
            ConflictException => StatusCodes.Status409Conflict,
            BadRequestException => StatusCodes.Status400BadRequest,
            UnauthorizedException => StatusCodes.Status401Unauthorized,
            DomainException => StatusCodes.Status400BadRequest,
            _ => StatusCodes.Status500InternalServerError
        };
    }
}
