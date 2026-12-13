using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Interfaces;

public interface ISearchRepository
{
    Task<List<SearchDefinition>> GetAllSearchesAsync();

    Task<SearchDefinition?> GetSearchByIdAsync(int searchId);

    Task<List<SearchCategory>> GetCategoriesAsync();

    Task<List<SearchParameter>> GetParametersAsync(int searchId);

    Task<List<SearchResultColumn>> GetResultColumnsAsync(int searchId);

    Task<bool> IsProcedureApprovedAsync(
        string procedureName,
        string procedureType
    );
}