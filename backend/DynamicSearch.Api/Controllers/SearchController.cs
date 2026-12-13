using System.Security.Claims;
using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DynamicSearch.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/search")]
public class SearchController : ControllerBase
{
    private readonly ISearchService _searchService;

    private readonly ISearchExecutionService _executionService;

    public SearchController(
        ISearchService searchService,
        ISearchExecutionService executionService)
    {
        _searchService = searchService;
        _executionService = executionService;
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

    // GET: api/search
    [HttpGet]
    public async Task<ActionResult<List<SearchListDto>>>
        GetSearches()
    {
        int userId = GetUserId();

        var searches = await _searchService
            .GetSearchesAsync(userId);

        return Ok(searches);
    }

    // GET: api/search/1/configuration
    [HttpGet("{id:int}/configuration")]
    public async Task<ActionResult<SearchConfigurationDto>>
        GetConfiguration(int id)
    {
        int userId = GetUserId();

        var configuration = await _searchService
            .GetConfigurationAsync(id, userId);

        return Ok(configuration);
    }

    // POST: api/search/1/execute
    [HttpPost("{id:int}/execute")]
    public async Task<ActionResult<SearchExecuteResponseDto>>
        Execute(
            int id,
            [FromBody] SearchExecuteRequestDto request,
            CancellationToken cancellationToken)
    {
        int userId = GetUserId();

        var result = await _executionService.ExecuteAsync(
            id,
            userId,
            request,
            cancellationToken
        );

        return Ok(result);
    }
}