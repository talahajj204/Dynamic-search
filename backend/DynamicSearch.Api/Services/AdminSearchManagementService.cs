using System.Data;
using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Helpers;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Services;

public class AdminSearchManagementService
{
    private readonly AdminDbConnectionFactory _adminDb;
    private readonly DbConnectionFactory _db;
    private readonly ILookupRepository _lookupRepository;
    private readonly IPermissionService _permissions;
    private readonly IExecutionLogRepository _logRepository;
    private readonly IProcedureMetadataRepository _metadata;

    public AdminSearchManagementService(
        AdminDbConnectionFactory adminDb,
        DbConnectionFactory db,
        ILookupRepository lookupRepository,
        IPermissionService permissions,
        IExecutionLogRepository logRepository,
        IProcedureMetadataRepository metadata)
    {
        _adminDb = adminDb;
        _db = db;
        _lookupRepository = lookupRepository;
        _permissions = permissions;
        _logRepository = logRepository;
        _metadata = metadata;
    }

    private async Task EnsureAdminAsync(int userId)
    {
        if (!await _permissions.IsAdminAsync(userId))
            throw new UnauthorizedAccessException();
    }

    public async Task<List<SearchDefinition>> GetSearchesAsync(
        int userId)
    {
        await EnsureAdminAsync(userId);

        using var connection = _adminDb.CreateConnection();

        var searches = await connection.QueryAsync<SearchDefinition>(
            """
            SELECT *
            FROM dbo.SearchDefinitions
            ORDER BY DisplayOrder, SearchId
            """);

        return searches.ToList();
    }

    public async Task<AdminSearchRequestDto> GetSearchAsync(
        int userId, int searchId)
    {
        await EnsureAdminAsync(userId);

        using var connection = _adminDb.CreateConnection();

        var search = await connection
            .QuerySingleOrDefaultAsync<SearchDefinition>(
                """
                SELECT *
                FROM dbo.SearchDefinitions
                WHERE SearchId = @SearchId
                """,
                new { SearchId = searchId });

        if (search == null)
            throw new KeyNotFoundException("Search not found.");

        var parameters = await connection.QueryAsync<SearchParameter>(
            """
            SELECT *
            FROM dbo.SearchParameters
            WHERE SearchId = @SearchId
            ORDER BY DisplayOrder
            """,
            new { SearchId = searchId });

        var columns = await connection.QueryAsync<SearchResultColumn>(
            """
            SELECT *
            FROM dbo.SearchResultColumns
            WHERE SearchId = @SearchId
            ORDER BY DisplayOrder
            """,
            new { SearchId = searchId });

        return new AdminSearchRequestDto
        {
            Search = search,
            Parameters = parameters.ToList(),
            ResultColumns = columns.ToList()
        };
    }

    private async Task<SearchExecuteResponseDto> TestCoreAsync(
        int userId,
        int searchId,
        SearchExecuteRequestDto request,
        bool publish,
        CancellationToken cancellationToken = default)
    {
        await EnsureAdminAsync(userId);

        using var adminConnection = _adminDb.CreateConnection();

        await adminConnection.OpenAsync(cancellationToken);

        using var transaction = await adminConnection
            .BeginTransactionAsync(
                IsolationLevel.Serializable,
                cancellationToken);

        var search = await adminConnection
            .QuerySingleOrDefaultAsync<SearchDefinition>(
                """
                SELECT *
                FROM dbo.SearchDefinitions WITH (UPDLOCK, HOLDLOCK)
                WHERE SearchId = @SearchId
                """,
                new { SearchId = searchId },
                transaction);

        if (search == null)
            throw new KeyNotFoundException("Search not found.");

        if (search.IsActive)
            throw new ArgumentException(
                "Deactivate the search before testing or publishing.");

        var approved = await adminConnection.QuerySingleAsync<int>(
            """
            SELECT COUNT(*)
            FROM dbo.ApprovedProcedures
            WHERE ProcedureName = @ProcedureName
              AND ProcedureType = 'Search'
              AND IsActive = 1
            """,
            new { search.ProcedureName },
            transaction);

        if (approved == 0)
            throw new UnauthorizedAccessException(
                "Procedure is not approved.");

        var categoryActive = await adminConnection
            .QuerySingleAsync<int>(
                """
                SELECT COUNT(*)
                FROM dbo.SearchCategories
                WHERE CategoryId = @CategoryId
                  AND IsActive = 1
                """,
                new { search.CategoryId },
                transaction);

        if (categoryActive == 0)
            throw new ArgumentException("Invalid search category.");

        var configurations = (
            await adminConnection.QueryAsync<SearchParameter>(
                """
                SELECT *
                FROM dbo.SearchParameters
                WHERE SearchId = @SearchId
                """,
                new { SearchId = searchId },
                transaction)).ToList();

        var resultColumns = (
            await adminConnection.QueryAsync<SearchResultColumn>(
                """
                SELECT *
                FROM dbo.SearchResultColumns
                WHERE SearchId = @SearchId
                """,
                new { SearchId = searchId },
                transaction)).ToList();

        var metadata = await _metadata.GetParametersAsync(
            search.ProcedureName);

        if (metadata.Count != configurations.Count)
            throw new ArgumentException(
                "Parameter configuration does not match SQL metadata.");

        foreach (var parameter in metadata)
        {
            var config = configurations.SingleOrDefault(c =>
                string.Equals(
                    c.ParameterName.TrimStart('@'),
                    parameter.ParameterName.TrimStart('@'),
                    StringComparison.OrdinalIgnoreCase));

            if (config == null ||
                parameter.IsOutput ||
                !string.Equals(
                    config.DataType,
                    parameter.DataType,
                    StringComparison.OrdinalIgnoreCase) ||
                config.SqlSize != parameter.SqlSize ||
                config.SqlPrecision != parameter.SqlPrecision ||
                config.SqlScale != parameter.SqlScale)
            {
                throw new ArgumentException(
                    "Invalid SQL parameter configuration.");
            }

            ParameterConfigurationHelper.Generate(parameter);
        }

        await LookupValidationHelper.ValidateAsync(
                configurations,
                request.Parameters,
                _lookupRepository,
                cancellationToken);

            var parameters = SqlParameterBuilder.Build(
            configurations,
            request.Parameters);

        var stopwatch = System.Diagnostics.Stopwatch.StartNew();

        var rows = new List<Dictionary<string, object?>>();

        List<SearchResultColumnDto> columns;

        using (var connection = _db.CreateConnection())
        {
            await connection.OpenAsync(cancellationToken);

            var command = new CommandDefinition(
                search.ProcedureName,
                parameters,
                commandType: CommandType.StoredProcedure,
                commandTimeout: 30,
                cancellationToken: cancellationToken);

            using var reader =
                await connection.ExecuteReaderAsync(command);

            if (reader.FieldCount == 0)
                throw new InvalidOperationException(
                    "No result set returned.");

            columns = ResultColumnHelper.Generate(
                reader,
                resultColumns);

            if (columns.Count == 0)
                throw new ArgumentException(
                    "No visible result columns.");

            while (await reader.ReadAsync(cancellationToken))
            {
                if (rows.Count >= 10000)
                    throw new InvalidOperationException(
                        "Result limit exceeded.");

                var row = new Dictionary<string, object?>();

                foreach (var column in columns)
                {
                    int index = reader.GetOrdinal(column.ColumnName);

                    row[column.ColumnName] =
                        reader.IsDBNull(index)
                            ? null
                            : reader.GetValue(index);
                }

                rows.Add(row);
            }

            if (await reader.NextResultAsync(cancellationToken))
                throw new InvalidOperationException(
                    "Multiple result sets are not supported.");
        }

        if (publish)
        {
            await adminConnection.ExecuteAsync(
                """
                UPDATE dbo.SearchDefinitions
                SET IsActive = 1
                WHERE SearchId = @SearchId
                """,
                new { SearchId = searchId },
                transaction);
        }

        await transaction.CommitAsync(cancellationToken);

        stopwatch.Stop();

        


        return new SearchExecuteResponseDto
        {
            SearchId = searchId,
            SearchName = search.SearchName,
            Columns = columns,
            Rows = rows,
            TotalRows = rows.Count,
            DurationMs = stopwatch.ElapsedMilliseconds,
            CanExport = false
        };
    }

    public async Task<SearchExecuteResponseDto> TestAsync(
        int userId,
        int searchId,
        SearchExecuteRequestDto request,
        bool publish,
        CancellationToken cancellationToken = default)
    {
        await EnsureAdminAsync(userId);

        var timer = System.Diagnostics.Stopwatch.StartNew();

        try
        {
            var result = await TestCoreAsync(
                userId, searchId, request,
                publish, cancellationToken);

            await WriteLogAsync(new ExecutionLog
            {
                SearchId = searchId,
                UserId = userId,
                ExecutedAt = DateTime.UtcNow,
                DurationMs = timer.ElapsedMilliseconds,
                Status = publish ? "Published" : "TestSuccess",
                ResultCount = result.TotalRows
            });

            return result;
        }
        catch (Exception exception)
        {
            await WriteLogAsync(new ExecutionLog
            {
                SearchId = searchId,
                UserId = userId,
                ExecutedAt = DateTime.UtcNow,
                DurationMs = timer.ElapsedMilliseconds,
                Status = publish ? "PublishFailed" : "TestFailed",
                ErrorMessage = exception is OperationCanceledException
                    ? "Operation cancelled."
                    : "Admin operation failed."
            });

            throw;
        }
    }

    private async Task WriteLogAsync(ExecutionLog log)
    {
        try
        {
            await _logRepository.AddLogAsync(log);
        }
        catch (Exception exception)
        {
            System.Diagnostics.Trace.TraceError(
                "Admin audit logging failed: {0}",
                exception.GetType().Name);
        }
    }

}
