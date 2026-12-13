using Microsoft.Data.SqlClient;
using OrderPortal.Api.Data;

namespace OrderPortal.Api.Tests;

public class PracticeDatabaseGuardTests
{
    [Fact]
    public void PracticeName_IsAllowed()
    {
        var exception = Record.Exception(() =>
            PracticeDatabaseGuard.EnsurePracticeDatabase("Database=OrderPortal_Training_Demo"));

        Assert.Null(exception);
    }

    [Fact]
    public void OtherName_IsRefused()
    {
        var exception = Assert.Throws<InvalidOperationException>(() =>
            PracticeDatabaseGuard.EnsurePracticeDatabase("Database=SomethingElse"));

        Assert.Contains("must start with OrderPortal_Training_", exception.Message);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("Database=")]
    public void EmptyName_IsRefused(string? connectionString)
    {
        var exception = Assert.Throws<InvalidOperationException>(() =>
            PracticeDatabaseGuard.EnsurePracticeDatabase(connectionString));

        Assert.Contains("no database name", exception.Message);
    }

    [Fact]
    public void NameWithWrongCase_IsRefused()
    {
        Assert.Throws<InvalidOperationException>(() =>
            PracticeDatabaseGuard.EnsurePracticeDatabase("Database=orderportal_training_demo"));
    }

    [Fact]
    public void UnreadableConnectionString_IsRefused()
    {
        var exception = Assert.Throws<InvalidOperationException>(() =>
            PracticeDatabaseGuard.EnsurePracticeDatabase("this is not a connection string"));

        Assert.Contains("could not be read", exception.Message);
    }

    [Fact]
    public void ErrorMessage_NeverShowsServerUserPasswordOrDatabaseName()
    {
        var builder = new SqlConnectionStringBuilder
        {
            DataSource = "leakcheck-server",
            UserID = "leakcheck-user",
            Password = "leakcheck-secret",
            InitialCatalog = "LeakCheckDatabase",
        };

        var exception = Assert.Throws<InvalidOperationException>(() =>
            PracticeDatabaseGuard.EnsurePracticeDatabase(builder.ConnectionString));

        Assert.DoesNotContain("leakcheck-server", exception.Message);
        Assert.DoesNotContain("leakcheck-user", exception.Message);
        Assert.DoesNotContain("leakcheck-secret", exception.Message);
        Assert.DoesNotContain("LeakCheckDatabase", exception.Message);
    }
}
