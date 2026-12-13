using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Repositories;

public class SearchRepository : ISearchRepository
{
    private readonly DbConnectionFactory _db;

    public SearchRepository(DbConnectionFactory db)
    {
        _db = db;
    }

    public async Task<List<SearchDefinition>> GetAllSearchesAsync()
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            SELECT *
            FROM dbo.SearchDefinitions
            WHERE IsActive = 1
            ORDER BY DisplayOrder";

        var result = await connection
            .QueryAsync<SearchDefinition>(sql);

        return result.ToList();
    }

    public async Task<SearchDefinition?> GetSearchByIdAsync(int searchId)
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            SELECT *
            FROM dbo.SearchDefinitions
            WHERE SearchId = @SearchId
            AND IsActive = 1";

        return await connection
            .QueryFirstOrDefaultAsync<SearchDefinition>(
                sql,
                new { SearchId = searchId }
            );
    }

    public async Task<List<SearchCategory>> GetCategoriesAsync()
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            SELECT *
            FROM dbo.SearchCategories
            WHERE IsActive = 1
            ORDER BY DisplayOrder";

        var result = await connection
            .QueryAsync<SearchCategory>(sql);

        return result.ToList();
    }

    public async Task<List<SearchParameter>> GetParametersAsync(int searchId)
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            SELECT *
            FROM dbo.SearchParameters
            WHERE SearchId = @SearchId
            ORDER BY DisplayOrder";

        var result = await connection
            .QueryAsync<SearchParameter>(
                sql,
                new { SearchId = searchId }
            );

        return result.ToList();
    }

    public async Task<List<SearchResultColumn>> GetResultColumnsAsync(int searchId)
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            SELECT *
            FROM dbo.SearchResultColumns
            WHERE SearchId = @SearchId
            ORDER BY DisplayOrder";

        var result = await connection
            .QueryAsync<SearchResultColumn>(
                sql,
                new { SearchId = searchId }
            );

        return result.ToList();
    }

    public async Task<bool> IsProcedureApprovedAsync(
        string procedureName,
        string procedureType)
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            SELECT COUNT(*)
            FROM dbo.ApprovedProcedures
            WHERE ProcedureName = @ProcedureName
            AND ProcedureType = @ProcedureType
            AND IsActive = 1";

        var count = await connection.QuerySingleAsync<int>(
            sql,
            new
            {
                ProcedureName = procedureName,
                ProcedureType = procedureType
            }
        );

        return count > 0;
    }
}