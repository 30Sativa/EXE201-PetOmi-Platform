using System.Text.Json.Nodes;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

namespace PetOmiPlatform.IntegrationTests.Infrastructure;

/// <summary>
/// Base for tests that walk through a business flow and compare the whole conversation with a snapshot.
/// Each class gets its own database.
/// </summary>
public abstract class ScenarioTest : IClassFixture<ApiFixture>
{
    protected const string Password = "Str0ng!Passw0rd";
    protected static readonly Guid AdminRoleId = Guid.Parse("11111111-0000-0000-0000-000000000002");

    protected ScenarioTest(ApiFixture fixture)
    {
        Fixture = fixture;
        Api = fixture.CreateRecorder();
        Setup = fixture.CreateRecorder();
    }

    protected ApiFixture Fixture { get; }

    /// <summary>Calls made here are part of the snapshot.</summary>
    protected ApiRecorder Api { get; }

    /// <summary>Calls made here prepare data and stay out of the snapshot.</summary>
    protected ApiRecorder Setup { get; }

    protected static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);

    protected static object LoginBody(string email, string password = Password, string device = "device-1") => new
    {
        email,
        password,
        deviceFingerprint = device,
        deviceName = "Test device",
        deviceType = "web"
    };

    protected async Task<Actor> SignUpAsync(string name)
    {
        var email = $"{name}@petomi.test";
        await Setup.PostAsync("/api/auth/register", new { email, password = Password, confirmPassword = Password });
        await Setup.GetAsync($"/api/auth/verify-email?token={Uri.EscapeDataString(Fixture.Factory.Emails.LastTokenFor(email))}");
        var token = await LoginAsync(email);
        await Setup.PostAsync("/api/profile/complete", new { fullName = $"{name} Nguyen", phone = "0901234567", gender = "Female" }, token);
        var me = await Setup.GetAsync("/api/auth/me", token);
        return new Actor(Id(me, "userId"), email, token);
    }

    protected async Task<Actor> SignUpAdminAsync(string name = "admin")
    {
        var actor = await SignUpAsync(name);
        await Fixture.Database.ExecuteAsync(
            "INSERT INTO dbo.UserRoles (UserID, RoleID) VALUES (@userId, @roleId)",
            ("@userId", actor.UserId),
            ("@roleId", AdminRoleId));
        return actor with { Token = await LoginAsync(actor.Email) };
    }

    protected async Task<string> LoginAsync(string email, string password = Password)
    {
        var response = await Setup.PostAsync("/api/auth/login", LoginBody(email, password));
        return Text(response, "accessToken");
    }

    /// <summary>Sends a command through the application pipeline, for flows that no plain HTTP call can reach.</summary>
    protected Task<JsonNode?> SendAsync<TResponse>(IRequest<TResponse> command) =>
        Api.RecordAsync(command.GetType().Name, async () =>
        {
            await using var scope = Fixture.Factory.Services.CreateAsyncScope();
            return await scope.ServiceProvider.GetRequiredService<ISender>().Send(command);
        });

    /// <summary>Runs a background service, which the test host does not start by itself, until its work shows.</summary>
    protected async Task RunWorkerAsync<TWorker>(Func<Task<bool>> isDone)
        where TWorker : IHostedService
    {
        var worker = ActivatorUtilities.CreateInstance<TWorker>(Fixture.Factory.Services);
        await worker.StartAsync(CancellationToken.None);
        try
        {
            await WaitUntilAsync(isDone);
        }
        finally
        {
            await worker.StopAsync(CancellationToken.None);
        }
    }

    protected static async Task WaitUntilAsync(Func<Task<bool>> isDone)
    {
        var deadline = DateTime.UtcNow.AddSeconds(30);
        while (!await isDone())
        {
            if (DateTime.UtcNow > deadline)
                throw new TimeoutException("The expected result did not show up in time.");
            await Task.Delay(50);
        }
    }

    protected static JsonNode Data(JsonNode? response) =>
        response?["data"] ?? throw new InvalidOperationException($"No data in response: {response?.ToJsonString()}");

    protected static string Text(JsonNode? response, string property) =>
        Data(response)[property]?.GetValue<string>()
        ?? throw new InvalidOperationException($"No '{property}' in response: {response?.ToJsonString()}");

    protected static Guid Id(JsonNode? response, string property) => Guid.Parse(Text(response, property));

    /// <summary>Finds a text anywhere in a response; the chat endpoints wrap their ids at different depths.</summary>
    protected static string Find(JsonNode? node, string property) =>
        TryFind(node, property) ?? throw new InvalidOperationException($"No '{property}' in response: {node?.ToJsonString()}");

    private static string? TryFind(JsonNode? node, string property) => node switch
    {
        JsonObject obj when obj[property] is JsonValue value => value.GetValue<string>(),
        JsonObject obj => obj.Select(pair => TryFind(pair.Value, property)).FirstOrDefault(found => found != null),
        _ => null
    };
}
