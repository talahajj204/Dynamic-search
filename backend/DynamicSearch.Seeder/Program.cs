using Microsoft.AspNetCore.Identity;
using Microsoft.Data.SqlClient;
using System.Data;

static string ReadPassword(string prompt)
{
    Console.Write(prompt);

    var password = new System.Text.StringBuilder();

    while (true)
    {
        var key = Console.ReadKey(true);

        if (key.Key == ConsoleKey.Enter)
            break;

        if (key.Key == ConsoleKey.Backspace)
        {
            if (password.Length > 0)
                password.Length--;

            continue;
        }

        if (!char.IsControl(key.KeyChar))
            password.Append(key.KeyChar);
    }

    Console.WriteLine();

    return password.ToString();
}

string databasePassword = ReadPassword(
    "Enter SQL Server sa password: "
);

var connectionString = new SqlConnectionStringBuilder
{
    DataSource = "localhost,1434",
    InitialCatalog = "DynamicSearchDB",
    UserID = "sa",
    Password = databasePassword,
    Encrypt = true,
    TrustServerCertificate = true
};

using var connection = new SqlConnection(
    connectionString.ConnectionString
);

await connection.OpenAsync();

var hasher = new PasswordHasher<string>();

var users = new[]
{
    new
    {
        FullName = "System Administrator",
        Username = "admin",
        Email = "admin@example.com",
        Role = "Admin"
    },

    new
    {
        FullName = "System Manager",
        Username = "manager",
        Email = "manager@example.com",
        Role = "Manager"
    },

    new
    {
        FullName = "System Viewer",
        Username = "viewer",
        Email = "viewer@example.com",
        Role = "Viewer"
    }
};

foreach (var user in users)
{
    using var checkCommand = connection.CreateCommand();

    checkCommand.CommandText = @"
        SELECT COUNT(*)
        FROM dbo.Users
        WHERE Username = @Username";

    checkCommand.Parameters.Add(
        "@Username", SqlDbType.NVarChar, 100
    ).Value = user.Username;

    int exists = Convert.ToInt32(
        await checkCommand.ExecuteScalarAsync()
    );

    if (exists > 0)
    {
        Console.WriteLine(
            $"{user.Username} already exists."
        );

        continue;
    }

    string password;

    do
    {
        password = ReadPassword(
            $"Enter password for {user.Username}: "
        );

        if (password.Length < 12)
        {
            Console.WriteLine(
                "Password must contain at least 12 characters."
            );
        }

    } while (password.Length < 12);

    string passwordHash = hasher.HashPassword(
        user.Username,
        password
    );

    using var transaction = connection.BeginTransaction();

    try
    {
        using var command = connection.CreateCommand();

        command.Transaction = transaction;

        command.CommandText = @"
            DECLARE @RoleId INT;

            SELECT @RoleId = RoleId
            FROM dbo.Roles
            WHERE RoleName = @RoleName;

            IF @RoleId IS NULL
                THROW 50001, 'Role not found.', 1;

            INSERT INTO dbo.Users
            (
                FullName,
                Username,
                Email,
                PasswordHash,
                IsActive
            )
            VALUES
            (
                @FullName,
                @Username,
                @Email,
                @PasswordHash,
                1
            );

            DECLARE @UserId INT =
                CONVERT(INT, SCOPE_IDENTITY());

            INSERT INTO dbo.UserRoles
            (
                UserId,
                RoleId
            )
            VALUES
            (
                @UserId,
                @RoleId
            );";

        command.Parameters.Add(
            "@FullName", SqlDbType.NVarChar, 100
        ).Value = user.FullName;

        command.Parameters.Add(
            "@Username", SqlDbType.NVarChar, 100
        ).Value = user.Username;

        command.Parameters.Add(
            "@Email", SqlDbType.NVarChar, 150
        ).Value = user.Email;

        command.Parameters.Add(
            "@PasswordHash", SqlDbType.NVarChar, 500
        ).Value = passwordHash;

        command.Parameters.Add(
            "@RoleName", SqlDbType.NVarChar, 100
        ).Value = user.Role;

        await command.ExecuteNonQueryAsync();

        transaction.Commit();

        Console.WriteLine(
            $"SUCCESS: {user.Username} created as {user.Role}."
        );
    }
    catch
    {
        transaction.Rollback();
        throw;
    }
}

Console.WriteLine("User seeding completed.");
