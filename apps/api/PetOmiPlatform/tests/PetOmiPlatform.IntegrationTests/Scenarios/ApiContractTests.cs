using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;
using PetOmiPlatform.IntegrationTests.Infrastructure;

namespace PetOmiPlatform.IntegrationTests.Scenarios;

/// <summary>
/// The web, mobile and AI clients depend on these. They need no database.
/// </summary>
public sealed class ApiContractTests : IDisposable
{
    private readonly PetOmiApiFactory _factory = new("Server=unused;Database=unused");

    public void Dispose() => _factory.Dispose();

    [Fact]
    public void Routes_and_who_may_call_them()
    {
        using var client = _factory.CreateClient();
        var endpoints = _factory.Services.GetRequiredService<EndpointDataSource>().Endpoints
            .OfType<RouteEndpoint>()
            .Where(endpoint => endpoint.Metadata.GetMetadata<ControllerActionDescriptor>() != null)
            .SelectMany(endpoint => endpoint.Metadata.GetRequiredMetadata<HttpMethodMetadata>().HttpMethods
                .Select(method => $"{method,-6} /{endpoint.RoutePattern.RawText?.TrimStart('/')}  [{Describe(endpoint)}]"))
            .Order(StringComparer.Ordinal);

        Snapshot.Verify("routes", string.Join('\n', endpoints));
    }

    [Fact]
    public async Task Request_and_response_schemas()
    {
        using var client = _factory.CreateClient(new() { BaseAddress = new Uri("https://localhost") });
        var document = JsonNode.Parse(await client.GetStringAsync("/swagger/v1/swagger.json"))!;

        RemoveProse(document);

        Snapshot.Verify("openapi", document.ToJsonString(new JsonSerializerOptions { WriteIndented = true }));
    }

    /// <summary>Comments are not part of the contract, and their line breaks depend on the checkout.</summary>
    private static void RemoveProse(JsonNode? node)
    {
        if (node is JsonArray items)
        {
            foreach (var item in items)
                RemoveProse(item);
        }
        else if (node is JsonObject obj)
        {
            foreach (var (name, value) in obj.ToList())
            {
                // A field that is called "description" is an object here, not a text.
                if (name is "summary" or "description" && value is JsonValue)
                    obj.Remove(name);
                else
                    RemoveProse(value);
            }
        }
    }

    private static string Describe(RouteEndpoint endpoint)
    {
        var text = new StringBuilder();
        if (endpoint.Metadata.GetMetadata<IAllowAnonymous>() != null)
            text.Append("anonymous");
        else
            text.AppendJoin(", ", endpoint.Metadata.GetOrderedMetadata<IAuthorizeData>()
                .Select(data => data.Policy ?? "signed in").Distinct().DefaultIfEmpty("open"));

        if (endpoint.Metadata.GetMetadata<EnableRateLimitingAttribute>() is { } limit)
            text.Append($"; rate limit {limit.PolicyName}");
        return text.ToString();
    }
}
