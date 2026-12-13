using System.Security.Claims;
using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DynamicSearch.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/lookups")]
public class LookupController : ControllerBase
{
    private readonly ILookupService _lookupService;

    public LookupController(ILookupService lookupService)
    {
        _lookupService = lookupService;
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

    [HttpGet("{id:int}")]
    public async Task<ActionResult<List<LookupOptionDto>>>
        GetOptions(
            int id,
            CancellationToken cancellationToken)
    {
        int userId = GetUserId();

        var options = await _lookupService.GetOptionsAsync(
            id,
            userId,
            cancellationToken
        );

        return Ok(options);
    }
}