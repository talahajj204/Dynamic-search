using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Interfaces;

public interface IExecutionLogRepository
{
    Task AddLogAsync(ExecutionLog log);

    Task<List<ExecutionLog>> GetLogsAsync(
        int pageNumber,
        int pageSize
    );
}