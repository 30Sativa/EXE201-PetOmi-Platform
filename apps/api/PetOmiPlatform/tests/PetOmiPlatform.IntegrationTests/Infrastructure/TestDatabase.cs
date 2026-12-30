using System.Text.RegularExpressions;
using Microsoft.Data.SqlClient;

namespace PetOmiPlatform.IntegrationTests.Infrastructure;

/// <summary>
/// A throw-away database built from the real scripts in <c>/database/script</c>, so the tests run
/// against the schema that is deployed rather than one inferred from the EF model.
/// </summary>
public sealed partial class TestDatabase : IAsyncDisposable
{
    public const string ServerVariable = "PETOMI_TEST_SQLSERVER";
    private const string DefaultServer = @"Server=(localdb)\MSSQLLocalDB;Integrated Security=true;TrustServerCertificate=true";
    private const string ScriptDatabaseName = "PetOmni_DB";

    private readonly string _masterConnectionString;
    private readonly string _databaseName;

    private TestDatabase(string masterConnectionString, string databaseName)
    {
        _masterConnectionString = masterConnectionString;
        _databaseName = databaseName;
        ConnectionString = new SqlConnectionStringBuilder(masterConnectionString)
        {
            InitialCatalog = databaseName
        }.ConnectionString;
    }

    public string ConnectionString { get; }

    public static async Task<TestDatabase> CreateAsync()
    {
        var server = Environment.GetEnvironmentVariable(ServerVariable) ?? DefaultServer;
        var master = new SqlConnectionStringBuilder(server) { InitialCatalog = "master" }.ConnectionString;
        var database = new TestDatabase(master, $"PetOmiTests_{Guid.NewGuid():N}");

        await using var connection = new SqlConnection(master);
        await connection.OpenAsync();

        foreach (var script in SchemaScripts())
        {
            var sql = Repair(await File.ReadAllTextAsync(script)).Replace(ScriptDatabaseName, database._databaseName);
            foreach (var batch in BatchSeparator().Split(sql).Where(batch => !string.IsNullOrWhiteSpace(batch)))
            {
                await using var command = connection.CreateCommand();
                command.CommandText = batch;
                command.CommandTimeout = 120;
                try
                {
                    await command.ExecuteNonQueryAsync();
                }
                catch (SqlException exception)
                {
                    await database.DisposeAsync();
                    throw new InvalidOperationException($"Script {Path.GetFileName(script)} failed: {exception.Message}", exception);
                }
            }
        }

        return database;
    }

    public async Task ExecuteAsync(string sql, params (string Name, object Value)[] parameters)
    {
        await using var connection = new SqlConnection(ConnectionString);
        await connection.OpenAsync();
        await using var command = connection.CreateCommand();
        command.CommandText = sql;
        foreach (var (name, value) in parameters)
            command.Parameters.AddWithValue(name, value);
        await command.ExecuteNonQueryAsync();
    }

    public async ValueTask DisposeAsync()
    {
        SqlConnection.ClearAllPools();
        await using var connection = new SqlConnection(_masterConnectionString);
        await connection.OpenAsync();
        await using var command = connection.CreateCommand();
        command.CommandText =
            $"USE master; IF DB_ID('{_databaseName}') IS NULL RETURN; ALTER DATABASE [{_databaseName}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [{_databaseName}];";
        await command.ExecuteNonQueryAsync();
    }

    /// <summary>
    /// 004_Seed_RolePermissions.sql ends the role list after 'Admin' although 'Vet' follows, so it
    /// does not run as committed. Remove this once the script is fixed.
    /// </summary>
    private static string Repair(string sql) => sql.Replace("'Admin');", "'Admin'),");

    private static IEnumerable<string> SchemaScripts()
    {
        // Demo data only makes snapshots depend on the seed; 004 holds the roles the application needs.
        return Directory.GetFiles(FindScriptDirectory(), "*.sql")
            .Where(path => !DemoSeed().IsMatch(Path.GetFileName(path)))
            .OrderBy(Path.GetFileName, StringComparer.Ordinal);
    }

    private static string FindScriptDirectory()
    {
        for (var directory = new DirectoryInfo(AppContext.BaseDirectory); directory != null; directory = directory.Parent)
        {
            var candidate = Path.Combine(directory.FullName, "database", "script");
            if (Directory.Exists(candidate))
                return candidate;
        }

        throw new DirectoryNotFoundException("Could not find database/script above the test output directory.");
    }

    [GeneratedRegex(@"^\s*GO\s*;?\s*$", RegexOptions.Multiline | RegexOptions.IgnoreCase)]
    private static partial Regex BatchSeparator();

    [GeneratedRegex(@"_Seed_(Demo|UserSessions|Hcm|OC3)", RegexOptions.IgnoreCase)]
    private static partial Regex DemoSeed();
}
