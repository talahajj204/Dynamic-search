using System.Data;
using Dapper;
using DynamicSearch.Api.Data;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Repositories;

public class AdminRepository : IAdminRepository
{
    private readonly AdminDbConnectionFactory _db;

    public AdminRepository(AdminDbConnectionFactory db)
    {
        _db = db;
    }

    public async Task<List<ApprovedProcedure>> GetApprovedProceduresAsync()
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            SELECT *
            FROM dbo.ApprovedProcedures
            WHERE IsActive = 1
            ORDER BY ProcedureName";

        var result = await connection
            .QueryAsync<ApprovedProcedure>(sql);

        return result.ToList();
    }

    public async Task<int> CreateSearchAsync(
        SearchDefinition search,
        List<SearchParameter> parameters,
        List<SearchResultColumn> columns)
    {
        using var connection = _db.CreateConnection();

        await connection.OpenAsync();

        using var transaction = connection.BeginTransaction();

        try
        {
            const string sql = @"
                INSERT INTO dbo.SearchDefinitions
                (
                    SearchName,
                    Description,
                    ProcedureName,
                    CategoryId,
                    IsActive,
                    DisplayOrder
                )
                OUTPUT INSERTED.SearchId
                VALUES
                (
                    @SearchName,
                    @Description,
                    @ProcedureName,
                    @CategoryId,
                    0,
                    @DisplayOrder
                )";

            int searchId = await connection.QuerySingleAsync<int>(
                sql,
                search,
                transaction
            );

            await InsertParametersAsync(
                connection,
                transaction,
                searchId,
                parameters
            );

            await InsertColumnsAsync(
                connection,
                transaction,
                searchId,
                columns
            );

            transaction.Commit();

            return searchId;
        }
        catch
        {
            transaction.Rollback();
            throw;
        }
    }

    public async Task UpdateSearchAsync(
        SearchDefinition search,
        List<SearchParameter> parameters,
        List<SearchResultColumn> columns)
    {
        using var connection = _db.CreateConnection();

        await connection.OpenAsync();

        using var transaction = connection.BeginTransaction();

        try
        {
            const string updateSql = @"
                UPDATE dbo.SearchDefinitions
                SET SearchName = @SearchName,
                    Description = @Description,
                    ProcedureName = @ProcedureName,
                    CategoryId = @CategoryId,
                    IsActive = 0,
                    DisplayOrder = @DisplayOrder
                WHERE SearchId = @SearchId";

            int affected = await connection.ExecuteAsync(
                updateSql,
                search,
                transaction
            );

            if (affected == 0)
            {
                throw new KeyNotFoundException(
                    "Search not found."
                );
            }

            await connection.ExecuteAsync(
                @"DELETE FROM dbo.SearchParameters
                  WHERE SearchId = @SearchId",
                new { search.SearchId },
                transaction
            );

            await connection.ExecuteAsync(
                @"DELETE FROM dbo.SearchResultColumns
                  WHERE SearchId = @SearchId",
                new { search.SearchId },
                transaction
            );

            await InsertParametersAsync(
                connection,
                transaction,
                search.SearchId,
                parameters
            );

            await InsertColumnsAsync(
                connection,
                transaction,
                search.SearchId,
                columns
            );

            transaction.Commit();
        }
        catch
        {
            transaction.Rollback();
            throw;
        }
    }

    public async Task SetSearchStatusAsync(
        int searchId,
        bool isActive)
    {
        using var connection = _db.CreateConnection();

        const string sql = @"
            UPDATE dbo.SearchDefinitions
            SET IsActive = @IsActive
            WHERE SearchId = @SearchId";

        int affected = await connection.ExecuteAsync(
            sql,
            new
            {
                SearchId = searchId,
                IsActive = isActive
            }
        );

        if (affected == 0)
        {
            throw new KeyNotFoundException("Search not found.");
        }
    }

    public async Task SaveRolePermissionAsync(
        SearchPermission permission)
    {
        using var connection = _db.CreateConnection();

        await connection.OpenAsync();

        using var transaction =
            connection.BeginTransaction(IsolationLevel.Serializable);

        const string sql = @"
            UPDATE dbo.SearchPermissions
            SET CanExecute = @CanExecute,
                CanExport = @CanExport
            WHERE SearchId = @SearchId
            AND RoleId = @RoleId;

            IF @@ROWCOUNT = 0
            BEGIN
                INSERT INTO dbo.SearchPermissions
                (
                    SearchId,
                    RoleId,
                    CanExecute,
                    CanExport
                )
                VALUES
                (
                    @SearchId,
                    @RoleId,
                    @CanExecute,
                    @CanExport
                );
            END";

        await connection.ExecuteAsync(
            sql,
            new
            {
                permission.SearchId,
                permission.RoleId,
                permission.CanExecute,
                CanExport = permission.CanExecute &&
                            permission.CanExport
            },
            transaction
        );

        transaction.Commit();
    }

    public async Task SaveUserPermissionAsync(
        SearchUserPermission permission)
    {
        using var connection = _db.CreateConnection();

        await connection.OpenAsync();

        using var transaction =
            connection.BeginTransaction(IsolationLevel.Serializable);

        const string sql = @"
            UPDATE dbo.SearchUserPermissions
            SET CanExecute = @CanExecute,
                CanExport = @CanExport
            WHERE SearchId = @SearchId
            AND UserId = @UserId;

            IF @@ROWCOUNT = 0
            BEGIN
                INSERT INTO dbo.SearchUserPermissions
                (
                    SearchId,
                    UserId,
                    CanExecute,
                    CanExport
                )
                VALUES
                (
                    @SearchId,
                    @UserId,
                    @CanExecute,
                    @CanExport
                );
            END";

        await connection.ExecuteAsync(
            sql,
            new
            {
                permission.SearchId,
                permission.UserId,
                permission.CanExecute,
                CanExport = permission.CanExecute &&
                            permission.CanExport
            },
            transaction
        );

        transaction.Commit();
    }

    private async Task InsertParametersAsync(
        IDbConnection connection,
        IDbTransaction transaction,
        int searchId,
        List<SearchParameter> parameters)
    {
        const string sql = @"
            INSERT INTO dbo.SearchParameters
            (
                SearchId,
                ParameterName,
                DisplayLabel,
                DataType,
                InputType,
                IsRequired,
                DefaultValue,
                Placeholder,
                ValidationRules,
                DisplayOrder,
                LookupId,
                SqlSize,
                SqlPrecision,
                SqlScale
            )
            VALUES
            (
                @SearchId,
                @ParameterName,
                @DisplayLabel,
                @DataType,
                @InputType,
                @IsRequired,
                @DefaultValue,
                @Placeholder,
                @ValidationRules,
                @DisplayOrder,
                @LookupId,
                @SqlSize,
                @SqlPrecision,
                @SqlScale
            )";

        foreach (var parameter in parameters)
        {
            parameter.SearchId = searchId;

            await connection.ExecuteAsync(
                sql,
                parameter,
                transaction
            );
        }
    }

    private async Task InsertColumnsAsync(
        IDbConnection connection,
        IDbTransaction transaction,
        int searchId,
        List<SearchResultColumn> columns)
    {
        const string sql = @"
            INSERT INTO dbo.SearchResultColumns
            (
                SearchId,
                ColumnName,
                DisplayLabel,
                Format,
                IsVisible,
                DisplayOrder
            )
            VALUES
            (
                @SearchId,
                @ColumnName,
                @DisplayLabel,
                @Format,
                @IsVisible,
                @DisplayOrder
            )";

        foreach (var column in columns)
        {
            column.SearchId = searchId;

            await connection.ExecuteAsync(
                sql,
                column,
                transaction
            );
        }
    }
}