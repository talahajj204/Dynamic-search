using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Repositories;

public class AuthRepository : IAuthRepository
{
    private readonly DbConnectionFactory _db;

    public AuthRepository(DbConnectionFactory db)
    {
        _db = db;
    }

    public async Task<User?> GetUserByUsernameAsync(string username)
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            SELECT *
            FROM dbo.Users
            WHERE Username = @Username
            AND IsActive = 1";

        return await connection.QueryFirstOrDefaultAsync<User>(
            sql,
            new { Username = username }
        );
    }

    public async Task<User?> GetUserByIdAsync(int userId)
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            SELECT *
            FROM dbo.Users
            WHERE UserId = @UserId
            AND IsActive = 1";

        return await connection.QueryFirstOrDefaultAsync<User>(
            sql,
            new { UserId = userId }
        );
    }

    public async Task<List<string>> GetUserRolesAsync(int userId)
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            SELECT r.RoleName
            FROM dbo.Roles r
            INNER JOIN dbo.UserRoles ur
                ON r.RoleId = ur.RoleId
            WHERE ur.UserId = @UserId";

        var result = await connection.QueryAsync<string>(
            sql,
            new { UserId = userId }
        );

        return result.ToList();
    }
}