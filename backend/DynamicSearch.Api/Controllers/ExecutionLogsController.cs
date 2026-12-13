using System.Security.Claims;
using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DynamicSearch.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin/logs")]
public class ExecutionLogsController : ControllerBase
{
    private readonly AdminDbConnectionFactory _db;
    private readonly IPermissionService _permissions;

    public ExecutionLogsController(
        AdminDbConnectionFactory db,
        IPermissionService permissions)
    {
        _db = db;
        _permissions = permissions;
    }

    [HttpGet]
    public async Task<IActionResult> GetLogs(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken cancellationToken = default)
    {
        if (!int.TryParse(
            User.FindFirstValue(ClaimTypes.NameIdentifier),
            out int userId))
        {
            return Unauthorized();
        }

        if (!await _permissions.IsAdminAsync(userId))
            return Forbid();

        page = Math.Max(1, page);
        pageSize = Math.Clamp(pageSize, 1, 100);

        long offset = ((long)page - 1) * pageSize;

        using var connection = _db.CreateConnection();

        const string sql = """
            SELECT
                l.LogId,
                l.SearchId,
                s.SearchName,
                l.UserId,
                u.FullName,
                l.ExecutedAt,
                l.DurationMs,
                l.Status,
                l.ResultCount,
                l.ErrorMessage
            FROM dbo.ExecutionLogs l
            INNER JOIN dbo.SearchDefinitions s
                ON l.SearchId = s.SearchId
            INNER JOIN dbo.Users u
                ON l.UserId = u.UserId
            ORDER BY l.ExecutedAt DESC, l.LogId DESC
            OFFSET @Offset ROWS
            FETCH NEXT @PageSize ROWS ONLY
            """;

        var logs = await connection.QueryAsync(
            new CommandDefinition(
                sql,
                new { Offset = offset, PageSize = pageSize },
                cancellationToken: cancellationToken));

        var total = await connection.QuerySingleAsync<long>(
            new CommandDefinition(
                "SELECT COUNT_BIG(*) FROM dbo.ExecutionLogs",
                cancellationToken: cancellationToken));

        return Ok(new
        {
            page,
            pageSize,
            totalRecords = total,
            totalPages = (long)Math.Ceiling(
                total / (double)pageSize),
            logs
        });
    }
}
