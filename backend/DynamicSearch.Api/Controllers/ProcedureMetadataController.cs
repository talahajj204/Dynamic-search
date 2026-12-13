using System.Security.Claims;
using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DynamicSearch.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin/procedures")]
public class ProcedureMetadataController : ControllerBase
{
    private readonly IProcedureMetadataService _service;

    public ProcedureMetadataController(
        IProcedureMetadataService service)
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

    [HttpGet("parameters")]
    public async Task<ActionResult<List<ProcedureParameterDto>>>
        GetParameters([FromQuery] string procedureName)
    {
        var parameters = await _service.GetParametersAsync(
            GetUserId(),
            procedureName);

        return Ok(parameters);
    }

    [HttpGet("configuration")]
    public async Task<ActionResult<List<SearchParameter>>>
        GenerateConfiguration([FromQuery] string procedureName)
    {
        var configuration =
            await _service.GenerateConfigurationAsync(
                GetUserId(),
                procedureName);

        return Ok(configuration);
    }
}
