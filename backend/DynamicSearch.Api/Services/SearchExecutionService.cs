using System.Data;
using System.Diagnostics;
using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Helpers;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Services;

public class SearchExecutionService : ISearchExecutionService
{
    private readonly DbConnectionFactory _db;
    private readonly ILookupRepository _lookupRepository;
    private readonly ISearchRepository _searchRepository;
    private readonly IPermissionRepository _permissionRepository;
    private readonly IExecutionLogRepository _logRepository;
    private readonly IAuthRepository _authRepository;

    private const int MaxRows = 10000;

    public SearchExecutionService(
        DbConnectionFactory db,
        ILookupRepository lookupRepository,
        ISearchRepository searchRepository,
        IPermissionRepository permissionRepository,
        IExecutionLogRepository logRepository,
        IAuthRepository authRepository)
    {
        _db = db;
        _lookupRepository = lookupRepository;
        _searchRepository = searchRepository;
        _permissionRepository = permissionRepository;
        _logRepository = logRepository;
        _authRepository = authRepository;
    }

    public async Task<SearchExecuteResponseDto> ExecuteAsync(
        int searchId,
        int userId,
        SearchExecuteRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var user = await _authRepository.GetUserByIdAsync(userId);

        if (user == null)
        {
            throw new UnauthorizedAccessException(
                "Invalid or inactive user."
            );
        }

        var search = await _searchRepository
            .GetSearchByIdAsync(searchId);

        if (search == null)
        {
            throw new KeyNotFoundException("Search not found.");
        }

        var categories = await _searchRepository
            .GetCategoriesAsync();

        if (!categories.Any(c => c.CategoryId == search.CategoryId))
        {
            throw new KeyNotFoundException("Search not available.");
        }

        var userPermission = await _permissionRepository
            .GetUserPermissionAsync(userId, searchId);

        var rolePermissions = await _permissionRepository
            .GetRolePermissionsAsync(userId, searchId);

        bool canExecute = userPermission?.CanExecute
            ?? rolePermissions.Any(p => p.CanExecute);

        bool canExport = canExecute &&
            (userPermission?.CanExport
            ?? rolePermissions.Any(p => p.CanExecute && p.CanExport));

        if (!canExecute)
        {
            throw new UnauthorizedAccessException(
                "You do not have permission to execute this search."
            );
        }

        var stopwatch = Stopwatch.StartNew();

        try
        {
            bool isApproved = await _searchRepository
                .IsProcedureApprovedAsync(
                    search.ProcedureName,
                    "Search"
                );

            if (!isApproved)
            {
                throw new InvalidOperationException(
                    "Stored procedure is not approved."
                );
            }

            var configurations = await _searchRepository
                .GetParametersAsync(searchId);

            var resultColumns = await _searchRepository
                .GetResultColumnsAsync(searchId);

            await LookupValidationHelper.ValidateAsync(
                configurations,
                request.Parameters,
                _lookupRepository,
                cancellationToken);

            var parameters = SqlParameterBuilder.Build(
                configurations,
                request.Parameters
            );

            var rows = new List<Dictionary<string, object?>>();

            using var connection = _db.CreateConnection();

            await connection.OpenAsync(cancellationToken);

            var definition = new CommandDefinition(
                commandText: search.ProcedureName,
                parameters: parameters,
                commandType: CommandType.StoredProcedure,
                commandTimeout: 30,
                cancellationToken: cancellationToken
            );

            using var reader = await connection
                .ExecuteReaderAsync(definition);

            if (reader.FieldCount == 0)
            {
                throw new InvalidOperationException(
                    "No tabular result set returned.");
            }

            var columns = ResultColumnHelper.Generate(
                reader,
                resultColumns
            );

            if (columns.Count == 0)
            {
                throw new InvalidOperationException(
                    "No visible result columns.");
            }

            var availableColumns =
                new Dictionary<string, int>(
                    StringComparer.OrdinalIgnoreCase
                );

            for (int i = 0; i < reader.FieldCount; i++)
            {
                availableColumns.Add(reader.GetName(i), i);
            }

            while (await reader.ReadAsync(cancellationToken))
            {
                if (rows.Count >= MaxRows)
                {
                    throw new InvalidOperationException(
                        "Too many results. Please refine your search."
                    );
                }

                var row = new Dictionary<string, object?>();

                foreach (var column in columns)
                {
                    int index = availableColumns[column.ColumnName];

                    row[column.ColumnName] = reader.IsDBNull(index)
                        ? null
                        : reader.GetValue(index);
                }

                rows.Add(row);
            }

            if (await reader.NextResultAsync(cancellationToken))
            {
                throw new InvalidOperationException(
                    "Multiple result sets are not supported."
                );
            }

            stopwatch.Stop();

            var response = new SearchExecuteResponseDto
            {
                SearchId = search.SearchId,
                SearchName = search.SearchName,
                Columns = columns,
                Rows = rows,
                TotalRows = rows.Count,
                DurationMs = stopwatch.ElapsedMilliseconds,
                CanExport = canExport
            };

            await _logRepository.AddLogAsync(new ExecutionLog
            {
                SearchId = searchId,
                UserId = userId,
                ExecutedAt = DateTime.UtcNow,
                DurationMs = stopwatch.ElapsedMilliseconds,
                Status = "Success",
                ResultCount = rows.Count,
                ErrorMessage = null
            });

            return response;
        }
        catch (Exception ex)
        {
            stopwatch.Stop();

            try
            {
                await _logRepository.AddLogAsync(new ExecutionLog
                {
                    SearchId = searchId,
                    UserId = userId,
                    ExecutedAt = DateTime.UtcNow,
                    DurationMs = stopwatch.ElapsedMilliseconds,
                    Status = ex is OperationCanceledException
                        ? "Cancelled"
                        : "Failed",
                    ResultCount = null,
                    ErrorMessage = "Search execution did not complete."
                });
            }
            catch
            {
                // Preserve the original execution exception.
            }

            throw;
        }
    }
}