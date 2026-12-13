using System.Data;
using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Repositories;

public class LookupRepository : ILookupRepository
{
    private readonly DbConnectionFactory _db;
    private readonly ISearchRepository _searchRepository;

    public LookupRepository(
        DbConnectionFactory db,
        ISearchRepository searchRepository)
    {
        _db = db;
        _searchRepository = searchRepository;
    }

    public async Task<SearchLookup?> GetLookupByIdAsync(int lookupId)
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            SELECT *
            FROM dbo.SearchLookups
            WHERE LookupId = @LookupId";

        return await connection
            .QueryFirstOrDefaultAsync<SearchLookup>(
                sql,
                new { LookupId = lookupId }
            );
    }

    public async Task<List<LookupOptionDto>> GetLookupOptionsAsync(
        SearchLookup lookup,
        CancellationToken cancellationToken = default)
    {
        bool isApproved = await _searchRepository
            .IsProcedureApprovedAsync(
                lookup.ProcedureName,
                "Lookup"
            );

        if (!isApproved)
        {
            throw new InvalidOperationException(
                "Lookup procedure is not approved."
            );
        }

        using var connection = _db.CreateConnection();

        var command = new CommandDefinition(
            commandText: lookup.ProcedureName,
            commandType: CommandType.StoredProcedure,
            commandTimeout: 30,
            cancellationToken: cancellationToken
        );

        
        await connection.OpenAsync(cancellationToken);

        using var reader =
            await connection.ExecuteReaderAsync(command);

        if (reader.FieldCount == 0)
            throw new InvalidOperationException(
                "Lookup returned no result set.");

        int valueIndex = reader.GetOrdinal(lookup.ValueField);
        int labelIndex = reader.GetOrdinal(lookup.DisplayField);

        var options = new List<LookupOptionDto>();

        while (await reader.ReadAsync(cancellationToken))
        {
            if (options.Count >= 5000)
                throw new InvalidOperationException(
                    "Lookup result limit exceeded.");

            if (reader.IsDBNull(valueIndex))
                throw new InvalidOperationException(
                    "Lookup value cannot be null.");

            options.Add(new LookupOptionDto
            {
                Value = reader.GetValue(valueIndex),
                Label = reader.IsDBNull(labelIndex)
                    ? string.Empty
                    : Convert.ToString(
                        reader.GetValue(labelIndex)) ?? string.Empty
            });
        }

        if (await reader.NextResultAsync(cancellationToken))
            throw new InvalidOperationException(
                "Multiple lookup result sets are not supported.");

        return options;
    }
}