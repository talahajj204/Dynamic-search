using DynamicSearch.Api.DTOs;

namespace DynamicSearch.Api.Interfaces;

public interface ISearchExecutionService
{
    Task<SearchExecuteResponseDto> ExecuteAsync(
        int searchId,
        int userId,
        SearchExecuteRequestDto request,
        CancellationToken cancellationToken = default
    );
}