using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Repositories;

public class PermissionRepository : IPermissionRepository
{
    private readonly DbConnectionFactory _db;

    public PermissionRepository(DbConnectionFactory db)
    {
        _db = db;
    }

    public async Task<List<SearchPermission>> GetRolePermissionsAsync(
        int userId,
        int searchId)
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            SELECT sp.*
            FROM dbo.SearchPermissions sp
            INNER JOIN dbo.UserRoles ur
                ON sp.RoleId = ur.RoleId
            WHERE ur.UserId = @UserId
            AND sp.SearchId = @SearchId";

        var result = await connection.QueryAsync<SearchPermission>(
            sql,
            new
            {
                UserId = userId,
                SearchId = searchId
            }
        );

        return result.ToList();
    }

    public async Task<SearchUserPermission?> GetUserPermissionAsync(
        int userId,
        int searchId)
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            SELECT *
            FROM dbo.SearchUserPermissions
            WHERE UserId = @UserId
            AND SearchId = @SearchId";

        return await connection
            .QueryFirstOrDefaultAsync<SearchUserPermission>(
                sql,
                new
                {
                    UserId = userId,
                    SearchId = searchId
                }
            );
    }
}