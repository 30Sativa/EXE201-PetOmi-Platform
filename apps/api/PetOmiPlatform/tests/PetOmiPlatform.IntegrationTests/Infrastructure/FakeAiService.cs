using System.Net;

namespace PetOmiPlatform.IntegrationTests.Infrastructure;

/// <summary>Stands in for the Python AI service. Calls to any other host reach the API under test.</summary>
public sealed class FakeAiService
{
    public const string BaseUrl = "http://ai.test";

    public HttpStatusCode Status { get; set; } = HttpStatusCode.Accepted;

    /// <summary>Accepts requests and then keeps the caller waiting until it gives up.</summary>
    public bool NeverAnswers { get; set; }

    /// <summary>The body of the last request the API sent.</summary>
    public string? LastRequest { get; private set; }

    public HttpMessageHandler CreateHandler(Func<HttpMessageHandler> api) => new Handler(this, api());

    private sealed class Handler(FakeAiService service, HttpMessageHandler api) : DelegatingHandler(api)
    {
        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            if (request.RequestUri?.Host != new Uri(BaseUrl).Host)
                return await base.SendAsync(request, cancellationToken);

            service.LastRequest = request.Content == null ? null : await request.Content.ReadAsStringAsync(cancellationToken);
            if (service.NeverAnswers)
                await Task.Delay(Timeout.Infinite, cancellationToken);
            return new HttpResponseMessage(service.Status) { Content = new StringContent("{}") };
        }
    }
}
