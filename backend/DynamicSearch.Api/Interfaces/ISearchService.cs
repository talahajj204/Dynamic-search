using DynamicSearch.Api.DTOs;

namespace DynamicSearch.Api.Interfaces;

public interface ISearchService
{
    Task<List<SearchListDto>> GetSearchesAsync(
        int userId
    );

    Task<SearchConfigurationDto> GetConfigurationAsync(
        int searchId,
        int userId
    );
}