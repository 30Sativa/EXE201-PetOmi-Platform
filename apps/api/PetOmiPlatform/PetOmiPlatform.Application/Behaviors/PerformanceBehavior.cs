using System.Diagnostics;
using MediatR;
using Microsoft.Extensions.Logging;

namespace PetOmiPlatform.Application.Behaviors
{
    public class PerformanceBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
        where TRequest : notnull
    {
        private const int SlowRequestMilliseconds = 500;

        private readonly ILogger<TRequest> _logger;

        public PerformanceBehavior(ILogger<TRequest> logger)
        {
            _logger = logger;
        }

        public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken cancellationToken)
        {
            var startedAt = Stopwatch.GetTimestamp();

            var response = await next();

            var elapsed = (long)Stopwatch.GetElapsedTime(startedAt).TotalMilliseconds;
            if (elapsed > SlowRequestMilliseconds)
            {
                // Never log the request itself: it can hold passwords, tokens and medical data.
                _logger.LogWarning("Long Running Request: {Name} ({Time} ms)", typeof(TRequest).Name, elapsed);
            }

            return response;
        }
    }
}
