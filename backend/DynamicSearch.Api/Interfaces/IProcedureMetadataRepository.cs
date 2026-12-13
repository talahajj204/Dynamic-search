using DynamicSearch.Api.DTOs;

namespace DynamicSearch.Api.Interfaces;

public interface IProcedureMetadataRepository
{
    Task<List<ProcedureParameterDto>> GetParametersAsync(
        string procedureName);
}
