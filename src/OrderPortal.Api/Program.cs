using Microsoft.EntityFrameworkCore;
using OrderPortal.Api.Data;

var builder = WebApplication.CreateBuilder(args);

// Safety guard: refuse to start unless the database is a practice database.
// This runs before the app is built, so `dotnet ef` migrations are covered too.
PracticeDatabaseGuard.EnsurePracticeDatabase(builder.Configuration.GetConnectionString("OrderPortal"));

// Add services to the container.

builder.Services.AddControllers();

// The connection string comes from dotnet user-secrets (ConnectionStrings:OrderPortal), never from a file.
// Compatibility level 150 = SQL Server 2019.
builder.Services.AddDbContext<OrderPortalDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("OrderPortal"),
        sql => sql.UseCompatibilityLevel(150)));
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();

// Makes Program visible to WebApplicationFactory in the integration tests.
public partial class Program { }
