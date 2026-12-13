using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using OrderPortal.Api.Data;

namespace OrderPortal.Api.Tests;

/// <summary>
/// Starts the API for tests against a separate test database on the same server as the practice database.
/// It takes the stored practice connection string and swaps only the database name.
/// Once per test run it drops and rebuilds that test database from the migrations.
/// It refuses to touch any database except exactly OrderPortal_Training_Tests.
/// </summary>
public class TestApiFactory : WebApplicationFactory<Program>
{
    public const string TestDatabaseName = "OrderPortal_Training_Tests";

    private static readonly object ResetLock = new();
    private static bool _databaseReady;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        var testConnectionString = BuildTestConnectionString();
        ResetTestDatabaseOnce(testConnectionString);
        builder.UseSetting("ConnectionStrings:OrderPortal", testConnectionString);
    }

    private static string BuildTestConnectionString()
    {
        var configuration = new ConfigurationBuilder()
            .AddUserSecrets<Program>()
            .AddEnvironmentVariables()
            .Build();

        var source = configuration.GetConnectionString("OrderPortal");
        if (string.IsNullOrWhiteSpace(source))
        {
            throw new InvalidOperationException(
                "Tests need the practice connection string in user-secrets (ConnectionStrings:OrderPortal) to find the server.");
        }

        try
        {
            return new SqlConnectionStringBuilder(source) { InitialCatalog = TestDatabaseName }.ConnectionString;
        }
        catch (Exception ex) when (ex is ArgumentException or FormatException)
        {
            // No inner exception: its text could repeat parts of the connection string.
            throw new InvalidOperationException("The stored connection settings could not be read.");
        }
    }

    private static void ResetTestDatabaseOnce(string testConnectionString)
    {
        lock (ResetLock)
        {
            if (_databaseReady)
            {
                return;
            }

            // Safety checks before anything destructive happens.
            PracticeDatabaseGuard.EnsurePracticeDatabase(testConnectionString);
            if (new SqlConnectionStringBuilder(testConnectionString).InitialCatalog != TestDatabaseName)
            {
                throw new InvalidOperationException(
                    $"Test safety rule failed: tests may only reset the database named {TestDatabaseName}.");
            }

            var options = new DbContextOptionsBuilder<OrderPortalDbContext>()
                .UseSqlServer(testConnectionString, sql => sql.UseCompatibilityLevel(150))
                .Options;

            using var db = new OrderPortalDbContext(options);
            db.Database.EnsureDeleted();
            db.Database.Migrate();

            _databaseReady = true;
        }
    }
}
