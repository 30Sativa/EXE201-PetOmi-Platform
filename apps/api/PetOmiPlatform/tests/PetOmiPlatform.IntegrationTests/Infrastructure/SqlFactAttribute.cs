namespace PetOmiPlatform.IntegrationTests.Infrastructure;

/// <summary>
/// Runs on SQL Server LocalDB (Windows) or on the server named by <c>PETOMI_TEST_SQLSERVER</c>.
/// Elsewhere the test is reported as skipped, except in CI, where a missing server has to fail the build.
/// </summary>
public sealed class SqlFactAttribute : FactAttribute
{
    public SqlFactAttribute()
    {
        var mustRun = OperatingSystem.IsWindows() ||
            Environment.GetEnvironmentVariable("CI") == "true" ||
            !string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable(TestDatabase.ServerVariable));

        if (!mustRun)
            Skip = $"Needs SQL Server: set {TestDatabase.ServerVariable} to a connection string.";
    }
}
