using DynamicSearch.Api.DTOs;

namespace DynamicSearch.Api.Interfaces;

public interface IExportService
{
    Task<byte[]> ExportCsvAsync(
        int searchId,
        int userId,
        SearchExecuteRequestDto request,
        CancellationToken cancellationToken = default
    );

    Task<byte[]> ExportExcelAsync(
        int searchId,
        int userId,
        SearchExecuteRequestDto request,
        CancellationToken cancellationToken = default
    );
}