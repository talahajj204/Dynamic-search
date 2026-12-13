using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Interfaces;

public interface IProcedureMetadataService
{
    Task<List<ProcedureParameterDto>> GetParametersAsync(
        int userId,
        string procedureName);

    Task<List<SearchParameter>> GenerateConfigurationAsync(
        int userId,
        string procedureName);
}
