using System.Security.Claims;
using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DynamicSearch.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/search/{id:int}/export")]
public class ExportController : ControllerBase
{
    private readonly IExportService _exportService;

    public ExportController(IExportService exportService)
    {
        _exportService = exportService;
    }

    private int GetUserId()
    {
        var userId = User.FindFirstValue(
            ClaimTypes.NameIdentifier
        );

        if (!int.TryParse(userId, out int id) || id <= 0)
        {
            throw new UnauthorizedAccessException(
                "Invalid user identity."
            );
        }

        return id;
    }

    // Export CSV
    [HttpPost("csv")]
    public async Task<IActionResult> ExportCsv(
        int id,
        [FromBody] SearchExecuteRequestDto request,
        CancellationToken cancellationToken)
    {
        int userId = GetUserId();

        var file = await _exportService.ExportCsvAsync(
            id,
            userId,
            request,
            cancellationToken
        );

        string fileName =
            $"Search_{id}_{DateTime.UtcNow:yyyyMMdd_HHmmss}.csv";

        return File(
            file,
            "text/csv; charset=utf-8",
            fileName
        );
    }

    // Export Excel
    [HttpPost("excel")]
    public async Task<IActionResult> ExportExcel(
        int id,
        [FromBody] SearchExecuteRequestDto request,
        CancellationToken cancellationToken)
    {
        int userId = GetUserId();

        var file = await _exportService.ExportExcelAsync(
            id,
            userId,
            request,
            cancellationToken
        );

        string fileName =
            $"Search_{id}_{DateTime.UtcNow:yyyyMMdd_HHmmss}.xlsx";

        return File(
            file,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            fileName
        );
    }
}