using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Interfaces;

namespace DynamicSearch.Api.Repositories;

public class ProcedureMetadataRepository
    : IProcedureMetadataRepository
{
    private readonly AdminDbConnectionFactory _db;

    public ProcedureMetadataRepository(
        AdminDbConnectionFactory db)
    {
        _db = db;
    }

    public async Task<List<ProcedureParameterDto>>
        GetParametersAsync(string procedureName)
    {
        using var connection = _db.CreateConnection();

        var approved = await connection.QuerySingleAsync<int>(
            """
            SELECT COUNT(*)
            FROM dbo.ApprovedProcedures
            WHERE ProcedureName = @ProcedureName
              AND ProcedureType = 'Search'
              AND IsActive = 1
            """,
            new { ProcedureName = procedureName });

        if (approved == 0)
        {
            throw new UnauthorizedAccessException(
                "Procedure is not approved.");
        }

        var objectId = await connection.QuerySingleOrDefaultAsync<int?>(
            """
            SELECT p.object_id
            FROM sys.procedures p
            INNER JOIN sys.schemas s
                ON p.schema_id = s.schema_id
            WHERE s.name + '.' + p.name = @ProcedureName
            """,
            new { ProcedureName = procedureName });

        if (objectId == null)
        {
            throw new KeyNotFoundException(
                "Procedure metadata not found.");
        }

        const string sql = """
            SELECT
                p.parameter_id AS ParameterId,
                p.name AS ParameterName,
                t.name AS DataType,

                CASE
                    WHEN p.max_length = -1 THEN -1
                    WHEN t.name IN ('nvarchar', 'nchar')
                        THEN p.max_length / 2
                    WHEN t.name IN ('varchar', 'char',
                                    'binary', 'varbinary')
                        THEN p.max_length
                    ELSE NULL
                END AS SqlSize,

                CASE
                    WHEN t.name IN ('decimal', 'numeric')
                        THEN p.precision
                    ELSE NULL
                END AS SqlPrecision,

                CASE
                    WHEN t.name IN ('decimal', 'numeric',
                                    'datetime2', 'time',
                                    'datetimeoffset')
                        THEN p.scale
                    ELSE NULL
                END AS SqlScale,

                p.is_output AS IsOutput

            FROM sys.parameters p

            INNER JOIN sys.types t
                ON p.user_type_id = t.user_type_id

            WHERE p.object_id = @ObjectId
              AND p.parameter_id > 0

            ORDER BY p.parameter_id
            """;

        var parameters =
            await connection.QueryAsync<ProcedureParameterDto>(
                sql,
                new { ObjectId = objectId });

        return parameters.ToList();
    }
}
