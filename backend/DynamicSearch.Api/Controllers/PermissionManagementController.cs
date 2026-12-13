using System.Security.Claims;
using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DynamicSearch.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin/permissions")]
public class PermissionManagementController : ControllerBase
{
    private readonly AdminDbConnectionFactory _db;
    private readonly IPermissionService _permissions;

    public PermissionManagementController(
        AdminDbConnectionFactory db,
        IPermissionService permissions)
    {
        _db = db;
        _permissions = permissions;
    }

    private async Task EnsureAdminAsync()
    {
        var claim = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        if (!int.TryParse(claim, out int userId) ||
            !await _permissions.IsAdminAsync(userId))
        {
            throw new UnauthorizedAccessException();
        }
    }

    [HttpGet("roles")]
    public async Task<IActionResult> GetRoles()
    {
        await EnsureAdminAsync();

        using var connection = _db.CreateConnection();

        var roles = await connection.QueryAsync(@"
            SELECT RoleId AS roleId,
                   RoleName AS roleName,
                   Description AS description
            FROM dbo.Roles
            ORDER BY RoleName
        ");

        return Ok(roles);
    }

    [HttpGet("users")]
    public async Task<IActionResult> GetUsers()
    {
        await EnsureAdminAsync();

        using var connection = _db.CreateConnection();

        var users = await connection.QueryAsync(@"
            SELECT UserId AS userId,
                   FullName AS fullName,
                   Username AS username,
                   Email AS email,
                   IsActive AS isActive
            FROM dbo.Users
            ORDER BY FullName
        ");

        return Ok(users);
    }

    [HttpGet("role/{roleId:int}")]
    public async Task<IActionResult> GetRolePermissions(
        int roleId)
    {
        await EnsureAdminAsync();

        using var connection = _db.CreateConnection();

        var permissions = await connection.QueryAsync(@"
            SELECT
                s.SearchId AS searchId,
                s.SearchName AS searchName,
                s.IsActive AS isActive,
                CAST(ISNULL(p.CanExecute, 0) AS BIT)
                    AS canExecute,
                CAST(ISNULL(p.CanExport, 0) AS BIT)
                    AS canExport
            FROM dbo.SearchDefinitions s
            LEFT JOIN dbo.SearchPermissions p
                ON s.SearchId = p.SearchId
                AND p.RoleId = @RoleId
            ORDER BY s.DisplayOrder, s.SearchName
        ", new { RoleId = roleId });

        return Ok(permissions);
    }

    [HttpGet("user/{userId:int}")]
    public async Task<IActionResult> GetUserPermissions(
        int userId)
    {
        await EnsureAdminAsync();

        using var connection = _db.CreateConnection();

        var permissions = await connection.QueryAsync(@"
            SELECT
                s.SearchId AS searchId,
                s.SearchName AS searchName,
                s.IsActive AS isActive,
                CAST(CASE WHEN p.PermissionId IS NULL
                    THEN 0 ELSE 1 END AS BIT)
                    AS hasOverride,
                CAST(ISNULL(p.CanExecute, 0) AS BIT)
                    AS canExecute,
                CAST(ISNULL(p.CanExport, 0) AS BIT)
                    AS canExport
            FROM dbo.SearchDefinitions s
            LEFT JOIN dbo.SearchUserPermissions p
                ON s.SearchId = p.SearchId
                AND p.UserId = @UserId
            ORDER BY s.DisplayOrder, s.SearchName
        ", new { UserId = userId });

        return Ok(permissions);
    }
}
