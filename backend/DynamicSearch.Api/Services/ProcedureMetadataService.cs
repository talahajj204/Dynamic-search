using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;
using DynamicSearch.Api.Helpers;

namespace DynamicSearch.Api.Services;

public class ProcedureMetadataService : IProcedureMetadataService
{
    private readonly IProcedureMetadataRepository _repository;
    private readonly IPermissionService _permissionService;

    public ProcedureMetadataService(
        IProcedureMetadataRepository repository,
        IPermissionService permissionService)
    {
        _repository = repository;
        _permissionService = permissionService;
    }

    public async Task<List<ProcedureParameterDto>> GetParametersAsync(
        int userId,
        string procedureName)
    {
        if (!await _permissionService.IsAdminAsync(userId))
        {
            throw new UnauthorizedAccessException(
                "Admin access required.");
        }

        if (string.IsNullOrWhiteSpace(procedureName))
        {
            throw new ArgumentException(
                "Procedure name is required.");
        }

        return await _repository.GetParametersAsync(
            procedureName.Trim());
    }

    public async Task<List<SearchParameter>> GenerateConfigurationAsync(
        int userId,
        string procedureName)
    {
        var parameters = await GetParametersAsync(
            userId,
            procedureName);

        return parameters
            .Select(ParameterConfigurationHelper.Generate)
            .ToList();
    }
}
