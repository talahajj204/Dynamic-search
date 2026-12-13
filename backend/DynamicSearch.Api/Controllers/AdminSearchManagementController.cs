using System.Security.Claims;
using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DynamicSearch.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin/search")]
public class AdminSearchManagementController : ControllerBase
{
    private readonly AdminSearchManagementService _service;

    public AdminSearchManagementController(
        AdminSearchManagementService service)
    {
        _service = service;
    }

    private int GetUserId()
    {
        if (!int.TryParse(
            User.FindFirstValue(ClaimTypes.NameIdentifier),
            out int userId) || userId <= 0)
        {
            throw new UnauthorizedAccessException();
        }

        return userId;
    }

    [HttpGet]
    public async Task<IActionResult> GetSearches()
    {
        return Ok(await _service.GetSearchesAsync(
            GetUserId()));
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetSearch(int id)
    {
        return Ok(await _service.GetSearchAsync(
            GetUserId(), id));
    }

    [HttpPost("{id:int}/test")]
    public async Task<IActionResult> TestSearch(
        int id,
        [FromBody] SearchExecuteRequestDto request,
        CancellationToken cancellationToken)
    {
        return Ok(await _service.TestAsync(
            GetUserId(),
            id,
            request,
            false,
            cancellationToken));
    }

    [HttpPost("{id:int}/publish")]
    public async Task<IActionResult> PublishSearch(
        int id,
        [FromBody] SearchExecuteRequestDto request,
        CancellationToken cancellationToken)
    {
        var result = await _service.TestAsync(
            GetUserId(),
            id,
            request,
            true,
            cancellationToken);

        return Ok(new
        {
            success = true,
            searchId = id,
            message = "Search published successfully.",
            totalRows = result.TotalRows
        });
    }
}
