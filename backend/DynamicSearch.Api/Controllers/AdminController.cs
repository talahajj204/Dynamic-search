using System.Security.Claims;
using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace DynamicSearch.Api.Controllers;

[ApiController]
[Authorize(Roles = "Admin")]
[Route("api/admin")]
public class AdminController : ControllerBase
{
    private readonly IAdminService _adminService;

    public AdminController(IAdminService adminService)
    {
        _adminService = adminService;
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

    // Get Approved Procedures
    [HttpGet("procedures")]
    public async Task<IActionResult> GetProcedures()
    {
        var procedures = await _adminService
            .GetProceduresAsync(GetUserId());

        return Ok(procedures);
    }

    // Create Search
    [HttpPost("search")]
    public async Task<IActionResult> CreateSearch(
        [FromBody] AdminSearchRequestDto request)
    {
        int searchId = await _adminService.CreateSearchAsync(
            GetUserId(),
            request.Search,
            request.Parameters,
            request.ResultColumns
        );

        return StatusCode(201, new
        {
            success = true,
            searchId,
            message = "Search draft created successfully."
        });
    }

    // Update Search
    [HttpPut("search/{id:int}")]
    public async Task<IActionResult> UpdateSearch(
        int id,
        [FromBody] AdminSearchRequestDto request)
    {
        request.Search.SearchId = id;

        await _adminService.UpdateSearchAsync(
            GetUserId(),
            request.Search,
            request.Parameters,
            request.ResultColumns
        );

        return Ok(new
        {
            success = true,
            message = "Search updated as draft."
        });
    }

    // Deactivate Search
    [HttpPatch("search/{id:int}/deactivate")]
    public async Task<IActionResult> DeactivateSearch(int id)
    {
        await _adminService.DeactivateSearchAsync(
            GetUserId(),
            id
        );

        return Ok(new
        {
            success = true,
            message = "Search deactivated successfully."
        });
    }

    // Save Role Permissions
    [HttpPut("permissions/role")]
    public async Task<IActionResult> SaveRolePermission(
        [FromBody] SearchPermission permission)
    {
        await _adminService.SaveRolePermissionAsync(
            GetUserId(),
            permission
        );

        return Ok(new
        {
            success = true,
            message = "Role permission saved successfully."
        });
    }

    // Save User Permissions
    [HttpPut("permissions/user")]
    public async Task<IActionResult> SaveUserPermission(
        [FromBody] SearchUserPermission permission)
    {
        await _adminService.SaveUserPermissionAsync(
            GetUserId(),
            permission
        );

        return Ok(new
        {
            success = true,
            message = "User permission saved successfully."
        });
    }
}