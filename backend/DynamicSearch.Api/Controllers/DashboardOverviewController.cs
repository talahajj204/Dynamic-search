using System.Security.Claims;
using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DynamicSearch.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/dashboard/overview")]
public class DashboardOverviewController : ControllerBase
{
    private readonly AdminDbConnectionFactory _db;
    private readonly IPermissionService _permissions;

    public DashboardOverviewController(
        AdminDbConnectionFactory db,
        IPermissionService permissions)
    {
        _db = db;
        _permissions = permissions;
    }

    [HttpGet]
    public async Task<IActionResult> GetOverview()
    {
        if (!int.TryParse(
            User.FindFirstValue(ClaimTypes.NameIdentifier),
            out int userId))
        {
            return Unauthorized();
        }

        if (!await _permissions.IsAdminAsync(userId))
        {
            return Forbid();
        }

        using var connection = _db.CreateConnection();

        var today = DateTime.UtcNow.Date;

        var stats = await connection.QueryFirstAsync(@"
            SELECT
                (SELECT COUNT(*)
                 FROM dbo.SearchDefinitions
                 WHERE IsActive = 1) AS totalSearches,

                (SELECT COUNT(*)
                 FROM dbo.Users
                 WHERE IsActive = 1) AS activeUsers,

                COUNT(*) AS executionsToday,

                COUNT(CASE
                    WHEN Status = 'Success'
                    THEN 1 END) AS successful,

                COUNT(CASE
                    WHEN Status IN ('Failed','Error','Timeout')
                    THEN 1 END) AS failed

            FROM dbo.ExecutionLogs
            WHERE ExecutedAt >= @Today
              AND ExecutedAt < @Tomorrow
              AND Status NOT IN (
                  'TestSuccess',
                  'TestFailed',
                  'Published',
                  'PublishFailed'
              )
        ", new
        {
            Today = today,
            Tomorrow = today.AddDays(1)
        });

        var recent = await connection.QueryAsync(@"
            SELECT TOP 5
                l.LogId AS logId,
                s.SearchName AS searchName,
                u.FullName AS fullName,
                l.ExecutedAt AS executedAt,
                l.ResultCount AS resultCount,
                l.Status AS status

            FROM dbo.ExecutionLogs l

            INNER JOIN dbo.SearchDefinitions s
                ON l.SearchId = s.SearchId

            INNER JOIN dbo.Users u
                ON l.UserId = u.UserId

            ORDER BY
                l.ExecutedAt DESC,
                l.LogId DESC
        ");

        return Ok(new
        {
            stats,
            recent
        });
    }
}
