namespace PetOmiPlatform.IntegrationTests.Infrastructure;

public sealed class ApiFixture : IAsyncLifetime
{
    private TestDatabase? _database;
    private PetOmiApiFactory? _factory;
    private int _recorderCount;

    public TestDatabase Database => _database ?? throw new InvalidOperationException("The test database is not ready.");

    public PetOmiApiFactory Factory => _factory ?? throw new InvalidOperationException("The API is not ready.");

    public async Task InitializeAsync()
    {
        _database = await TestDatabase.CreateAsync();
        _factory = new PetOmiApiFactory(_database.ConnectionString);
    }

    public async Task DisposeAsync()
    {
        if (_factory != null)
            await _factory.DisposeAsync();
        if (_database != null)
            await _database.DisposeAsync();
    }

    /// <summary>Calls the API, optionally one that runs with other settings than <see cref="PetOmiApiFactory"/> gives it.</summary>
    public ApiRecorder CreateRecorder(params (string Name, string Value)[] settings)
    {
        var factory = settings.Length == 0
            ? Factory
            : Factory.WithWebHostBuilder(builder =>
            {
                foreach (var (name, value) in settings)
                    builder.UseSetting(name, value);
            });
        var client = factory.CreateClient(new() { AllowAutoRedirect = false, BaseAddress = new Uri("https://localhost") });
        return new ApiRecorder(client, ++_recorderCount);
    }
}
