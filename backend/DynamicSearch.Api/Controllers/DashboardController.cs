using System.Security.Claims;
using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DynamicSearch.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/dashboard")]
public class DashboardController : ControllerBase
{
    private readonly AdminDbConnectionFactory _db;
    private readonly IPermissionService _permissions;

    public DashboardController(
        AdminDbConnectionFactory db,
        IPermissionService permissions)
    {
        _db = db;
        _permissions = permissions;
    }

    [HttpGet("analytics")]
    public async Task<IActionResult> GetAnalytics()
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

        var start = today.AddDays(
            -((7 + (int)today.DayOfWeek - 1) % 7) - 77
        );

        var args = new
        {
            Start = start,
            Today = today,
            Tomorrow = today.AddDays(1)
        };

        var activity = await connection.QueryAsync(@"
            SELECT
                CONVERT(varchar(10), ExecutedAt, 23) AS [date],
                COUNT(*) AS [count]
            FROM dbo.ExecutionLogs
            WHERE ExecutedAt >= @Start
              AND ExecutedAt < @Tomorrow
              AND Status NOT IN
                  ('TestSuccess','TestFailed','Published','PublishFailed')
            GROUP BY CONVERT(varchar(10), ExecutedAt, 23)
            ORDER BY [date]
        ", args);

        var health = await connection.QueryFirstAsync(@"
            SELECT
                COUNT(*) AS total,
                COUNT(CASE WHEN Status = 'Success'
                    THEN 1 END) AS successful,
                COUNT(CASE WHEN Status IN ('Failed','Error','Timeout')
                    THEN 1 END) AS failed
            FROM dbo.ExecutionLogs
            WHERE ExecutedAt >= @Start
              AND ExecutedAt < @Tomorrow
              AND Status NOT IN
                  ('TestSuccess','TestFailed','Published','PublishFailed')
        ", args);

        var mostUsed = await connection.QueryFirstOrDefaultAsync(@"
            SELECT TOP 1
                s.SearchName AS searchName,
                COUNT(*) AS executions
            FROM dbo.ExecutionLogs l
            INNER JOIN dbo.SearchDefinitions s
                ON l.SearchId = s.SearchId
            WHERE l.ExecutedAt >= @Today
              AND l.ExecutedAt < @Tomorrow
              AND l.Status = 'Success'
            GROUP BY s.SearchId, s.SearchName
            ORDER BY executions DESC, s.SearchName
        ", args);

        var recent = await connection.QueryAsync(@"
            SELECT TOP 5
                l.LogId AS logId,
                s.SearchName AS searchName,
                l.ExecutedAt AS executedAt,
                l.DurationMs AS durationMs,
                l.Status AS status
            FROM dbo.ExecutionLogs l
            INNER JOIN dbo.SearchDefinitions s
                ON l.SearchId = s.SearchId
            ORDER BY l.ExecutedAt DESC, l.LogId DESC
        ");

        return Ok(new
        {
            startDate = start.ToString("yyyy-MM-dd"),
            today = today.ToString("yyyy-MM-dd"),
            activity,
            health,
            mostUsed,
            recent
        });
    }
}
