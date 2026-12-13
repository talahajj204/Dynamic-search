using DynamicSearch.Api.DTOs;

namespace DynamicSearch.Api.Interfaces;

public interface ILookupService
{
    Task<List<LookupOptionDto>> GetOptionsAsync(
        int lookupId,
        int userId,
        CancellationToken cancellationToken = default
    );
}