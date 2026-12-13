using DynamicSearch.Api.Models;
using DynamicSearch.Api.DTOs;

namespace DynamicSearch.Api.Interfaces;

public interface ILookupRepository
{
    Task<SearchLookup?> GetLookupByIdAsync(int lookupId);

    Task<List<LookupOptionDto>> GetLookupOptionsAsync(
        SearchLookup lookup,
        CancellationToken cancellationToken = default
    );
}