using System.ComponentModel.DataAnnotations;
using System.Data;
using System.Security.Claims;
using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace DynamicSearch.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin/users")]
public class UserManagementController : ControllerBase
{
    private readonly AdminDbConnectionFactory _db;
    private readonly IPermissionService _permissions;
    private readonly IPasswordHasher<User> _hasher;

    public UserManagementController(
        AdminDbConnectionFactory db,
        IPermissionService permissions,
        IPasswordHasher<User> hasher)
    {
        _db = db;
        _permissions = permissions;
        _hasher = hasher;
    }

    private async Task<int> EnsureAdminAsync()
    {
        if (!int.TryParse(
            User.FindFirstValue(ClaimTypes.NameIdentifier),
            out int userId) ||
            !await _permissions.IsAdminAsync(userId))
        {
            throw new UnauthorizedAccessException();
        }

        return userId;
    }

    [HttpGet]
    public async Task<IActionResult> GetUsers()
    {
        await EnsureAdminAsync();

        using var connection = _db.CreateConnection();

        var users = await connection.QueryAsync(@"
            SELECT
                u.UserId AS userId,
                u.FullName AS fullName,
                u.Username AS username,
                u.Email AS email,
                u.IsActive AS isActive,
                STRING_AGG(r.RoleName, ', ') AS roleName,
                CASE WHEN COUNT(r.RoleId) = 1
                    THEN MAX(r.RoleId)
                    ELSE NULL
                END AS roleId
            FROM dbo.Users u
            LEFT JOIN dbo.UserRoles ur
                ON u.UserId = ur.UserId
            LEFT JOIN dbo.Roles r
                ON ur.RoleId = r.RoleId
            GROUP BY
                u.UserId, u.FullName,
                u.Username, u.Email, u.IsActive
            ORDER BY u.FullName
        ");

        return Ok(users);
    }

    [HttpGet("roles")]
    public async Task<IActionResult> GetRoles()
    {
        await EnsureAdminAsync();

        using var connection = _db.CreateConnection();

        return Ok(await connection.QueryAsync(@"
            SELECT RoleId AS roleId,
                   RoleName AS roleName
            FROM dbo.Roles
            ORDER BY RoleName
        "));
    }

    [HttpPost]
    public async Task<IActionResult> CreateUser(
        CreateUserRequest request)
    {
        await EnsureAdminAsync();

        using var connection = _db.CreateConnection();
        await connection.OpenAsync();

        using var transaction =
            connection.BeginTransaction(
                IsolationLevel.Serializable);

        var roleExists = await connection.ExecuteScalarAsync<int>(
            "SELECT COUNT(*) FROM dbo.Roles WHERE RoleId = @RoleId",
            new { request.RoleId }, transaction);

        if (roleExists == 0)
            return BadRequest(new { message = "Invalid role." });

        var user = new User
        {
            FullName = request.FullName.Trim(),
            Username = request.Username.Trim(),
            Email = request.Email.Trim(),
            IsActive = request.IsActive
        };

        user.PasswordHash =
            _hasher.HashPassword(user, request.Password);

        try
        {
            var userId = await connection.ExecuteScalarAsync<int>(@"
                INSERT INTO dbo.Users
                (FullName, Username, Email,
                 PasswordHash, IsActive)
                VALUES
                (@FullName, @Username, @Email,
                 @PasswordHash, @IsActive);

                SELECT CAST(SCOPE_IDENTITY() AS INT);
            ", user, transaction);

            await connection.ExecuteAsync(@"
                INSERT INTO dbo.UserRoles
                (UserId, RoleId)
                VALUES (@UserId, @RoleId)
            ", new
            {
                UserId = userId,
                request.RoleId
            }, transaction);

            transaction.Commit();

            return Ok(new
            {
                success = true,
                userId,
                message = "User created successfully."
            });
        }
        catch (SqlException ex)
            when (ex.Number is 2601 or 2627)
        {
            transaction.Rollback();

            return Conflict(new
            {
                message = "Username or email already exists."
            });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> UpdateUser(
        int id, UpdateUserRequest request)
    {
        var currentAdminId = await EnsureAdminAsync();

        using var connection = _db.CreateConnection();
        await connection.OpenAsync();

        using var transaction =
            connection.BeginTransaction(
                IsolationLevel.Serializable);

        var exists = await connection.ExecuteScalarAsync<int>(
            "SELECT COUNT(*) FROM dbo.Users WHERE UserId = @Id",
            new { Id = id }, transaction);

        if (exists == 0)
            return NotFound(new { message = "User not found." });

        var roleName = await connection.ExecuteScalarAsync<string>(
            "SELECT RoleName FROM dbo.Roles WHERE RoleId = @RoleId",
            new { request.RoleId }, transaction);

        if (roleName == null)
            return BadRequest(new { message = "Invalid role." });

        if (id == currentAdminId && roleName != "Admin")
            return BadRequest(new
            {
                message = "You cannot remove your own Admin role."
            });

        try
        {
            await connection.ExecuteAsync(@"
                UPDATE dbo.Users
                SET FullName = @FullName,
                    Username = @Username,
                    Email = @Email
                WHERE UserId = @Id
            ", new
            {
                Id = id,
                FullName = request.FullName.Trim(),
                Username = request.Username.Trim(),
                Email = request.Email.Trim()
            }, transaction);

            await connection.ExecuteAsync(@"
                DELETE FROM dbo.UserRoles
                WHERE UserId = @Id;

                INSERT INTO dbo.UserRoles
                (UserId, RoleId)
                VALUES (@Id, @RoleId);
            ", new
            {
                Id = id,
                request.RoleId
            }, transaction);

            transaction.Commit();

            return Ok(new
            {
                success = true,
                message = "User updated successfully."
            });
        }
        catch (SqlException ex)
            when (ex.Number is 2601 or 2627)
        {
            transaction.Rollback();

            return Conflict(new
            {
                message = "Username or email already exists."
            });
        }
    }

    [HttpPatch("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(
        int id, UserStatusRequest request)
    {
        var currentAdminId = await EnsureAdminAsync();

        if (id == currentAdminId && !request.IsActive)
            return BadRequest(new
            {
                message = "You cannot deactivate your own account."
            });

        using var connection = _db.CreateConnection();

        var affected = await connection.ExecuteAsync(@"
            UPDATE dbo.Users
            SET IsActive = @IsActive
            WHERE UserId = @Id
        ", new
        {
            Id = id,
            request.IsActive
        });

        if (affected == 0)
            return NotFound(new { message = "User not found." });

        return Ok(new
        {
            success = true,
            message = request.IsActive
                ? "Account activated."
                : "Account deactivated."
        });
    }

    [HttpPut("{id:int}/password")]
    public async Task<IActionResult> ResetPassword(
        int id, ResetUserPasswordRequest request)
    {
        await EnsureAdminAsync();

        using var connection = _db.CreateConnection();

        var user = await connection.QueryFirstOrDefaultAsync<User>(@"
            SELECT UserId, FullName, Username,
                   Email, IsActive
            FROM dbo.Users
            WHERE UserId = @Id
        ", new { Id = id });

        if (user == null)
            return NotFound(new { message = "User not found." });

        var passwordHash =
            _hasher.HashPassword(user, request.Password);

        await connection.ExecuteAsync(@"
            UPDATE dbo.Users
            SET PasswordHash = @PasswordHash
            WHERE UserId = @Id
        ", new
        {
            Id = id,
            PasswordHash = passwordHash
        });

        return Ok(new
        {
            success = true,
            message = "Password reset successfully."
        });
    }
}

public class UpdateUserRequest
{
    [Required, StringLength(100, MinimumLength = 2)]
    public string FullName { get; set; } = "";

    [Required, StringLength(100, MinimumLength = 3)]
    [RegularExpression(@"^[a-zA-Z0-9_.-]+$")]
    public string Username { get; set; } = "";

    [Required, EmailAddress, StringLength(150)]
    public string Email { get; set; } = "";

    [Range(1, int.MaxValue)]
    public int RoleId { get; set; }
}

public class CreateUserRequest : UpdateUserRequest
{
    [Required, StringLength(128, MinimumLength = 12)]
    public string Password { get; set; } = "";

    public bool IsActive { get; set; } = true;
}

public class UserStatusRequest
{
    public bool IsActive { get; set; }
}

public class ResetUserPasswordRequest
{
    [Required, StringLength(128, MinimumLength = 12)]
    public string Password { get; set; } = "";
}
