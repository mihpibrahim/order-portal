using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using OrderPortal.Api.Data;

namespace OrderPortal.Api.Tests;

/// <summary>
/// Starts the API for tests on an in-memory SQLite database, built from the model with the seed data.
/// It never connects to SQL Server: the SQL Server registration is replaced, and the factory
/// refuses to start if the database provider is not SQLite. No migration is used.
/// Each factory has its own private database, so tests that change data must use their own factory.
/// </summary>
public class SqliteApiFactory : WebApplicationFactory<Program>
{
    private readonly SqliteConnection _connection = new("DataSource=:memory:");

    public SqliteApiFactory()
    {
        // The in-memory database lives as long as this connection stays open.
        _connection.Open();
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // A harmless practice-style name so PracticeDatabaseGuard still runs and passes.
        // Nothing connects to it: the SQL Server registration is replaced below.
        builder.UseSetting("ConnectionStrings:OrderPortal", "Database=OrderPortal_Training_Tests");

        builder.ConfigureServices(services =>
        {
            var sqlServerRegistrations = services
                .Where(d => d.ServiceType == typeof(DbContextOptions<OrderPortalDbContext>)
                    || (d.ServiceType.IsGenericType
                        && d.ServiceType.Name.StartsWith("IDbContextOptionsConfiguration")
                        && d.ServiceType.GenericTypeArguments.Contains(typeof(OrderPortalDbContext))))
                .ToList();
            foreach (var registration in sqlServerRegistrations)
            {
                services.Remove(registration);
            }

            services.AddDbContext<OrderPortalDbContext>(options => options.UseSqlite(_connection));
        });
    }

    protected override IHost CreateHost(IHostBuilder builder)
    {
        var host = base.CreateHost(builder);

        using var scope = host.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<OrderPortalDbContext>();
        if (!db.Database.IsSqlite())
        {
            throw new InvalidOperationException(
                "Test safety rule failed: these tests may only use the in-memory SQLite database.");
        }

        db.Database.EnsureCreated();
        return host;
    }

    /// <summary>Removes one customer's price for one product, in this factory's private database only.</summary>
    public void RemovePrice(int customerId, string sku)
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<OrderPortalDbContext>();
        var productId = db.Products.Single(p => p.Sku == sku).Id;
        db.CustomerPrices.Where(cp => cp.CustomerId == customerId && cp.ProductId == productId).ExecuteDelete();
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing)
        {
            _connection.Dispose();
        }
    }
}
