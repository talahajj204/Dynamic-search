using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Repositories;

public class ExecutionLogRepository : IExecutionLogRepository
{
    private readonly DbConnectionFactory _db;

    public ExecutionLogRepository(DbConnectionFactory db)
    {
        _db = db;
    }

    public async Task AddLogAsync(ExecutionLog log)
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            INSERT INTO dbo.ExecutionLogs
            (
                SearchId,
                UserId,
                ExecutedAt,
                DurationMs,
                Status,
                ResultCount,
                ErrorMessage
            )
            VALUES
            (
                @SearchId,
                @UserId,
                @ExecutedAt,
                @DurationMs,
                @Status,
                @ResultCount,
                @ErrorMessage
            )";

        await connection.ExecuteAsync(sql, log);
    }

    public async Task<List<ExecutionLog>> GetLogsAsync(
        int pageNumber,
        int pageSize)
    {
        using var connection = _db.CreateConnection();

        pageNumber = Math.Max(pageNumber, 1);
        pageSize = Math.Clamp(pageSize, 1, 100);

        long offset = ((long)pageNumber - 1) * pageSize;

        const string sql = @"
            SELECT *
            FROM dbo.ExecutionLogs
            ORDER BY ExecutedAt DESC, LogId DESC
            OFFSET @Offset ROWS
            FETCH NEXT @PageSize ROWS ONLY";

        var result = await connection.QueryAsync<ExecutionLog>(
            sql,
            new
            {
                Offset = offset,
                PageSize = pageSize
            }
        );

        return result.ToList();
    }
}