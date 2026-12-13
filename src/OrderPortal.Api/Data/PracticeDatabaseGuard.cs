using Microsoft.Data.SqlClient;

namespace OrderPortal.Api.Data;

/// <summary>
/// Safety guard: the app may only use a practice database.
/// Refuses unless the database name in the connection string starts with "OrderPortal_Training_".
/// Error messages name the rule that failed. They never show the connection string,
/// server, user, password or the database name.
/// </summary>
public static class PracticeDatabaseGuard
{
    public const string RequiredPrefix = "OrderPortal_Training_";

    public static void EnsurePracticeDatabase(string? connectionString)
    {
        var databaseName = ReadDatabaseName(connectionString);

        if (string.IsNullOrWhiteSpace(databaseName))
        {
            throw new InvalidOperationException(
                "Database safety rule failed: no database name was found in the connection settings.");
        }

        if (!databaseName.StartsWith(RequiredPrefix, StringComparison.Ordinal))
        {
            throw new InvalidOperationException(
                $"Database safety rule failed: the database name must start with {RequiredPrefix}.");
        }
    }

    private static string? ReadDatabaseName(string? connectionString)
    {
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            return null;
        }

        try
        {
            return new SqlConnectionStringBuilder(connectionString).InitialCatalog;
        }
        catch (Exception ex) when (ex is ArgumentException or FormatException)
        {
            // Deliberately no inner exception: its text could repeat parts of the connection string.
            throw new InvalidOperationException(
                "Database safety rule failed: the connection settings could not be read.");
        }
    }
}
