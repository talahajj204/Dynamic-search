using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Interfaces;

namespace DynamicSearch.Api.Services;

public class LookupService : ILookupService
{
    private readonly ILookupRepository _lookupRepository;
    private readonly ISearchService _searchService;

    public LookupService(
        ILookupRepository lookupRepository,
        ISearchService searchService)
    {
        _lookupRepository = lookupRepository;
        _searchService = searchService;
    }

    public async Task<List<LookupOptionDto>> GetOptionsAsync(
        int lookupId,
        int userId,
        CancellationToken cancellationToken = default)
    {
        var lookup = await _lookupRepository
            .GetLookupByIdAsync(lookupId);

        if (lookup == null)
        {
            throw new KeyNotFoundException(
                "Lookup not found."
            );
        }

        var searches = await _searchService
            .GetSearchesAsync(userId);

        bool isAuthorized = false;

        foreach (var search in searches)
        {
            cancellationToken.ThrowIfCancellationRequested();

            var configuration = await _searchService
                .GetConfigurationAsync(
                    search.SearchId,
                    userId
                );

            if (configuration.Parameters.Any(
                p => p.LookupId == lookupId))
            {
                isAuthorized = true;
                break;
            }
        }

        if (!isAuthorized)
        {
            throw new UnauthorizedAccessException(
                "You cannot access this lookup."
            );
        }

        return await _lookupRepository
            .GetLookupOptionsAsync(
                lookup,
                cancellationToken
            );
    }
}