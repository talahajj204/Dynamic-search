using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Services;

public class AdminService : IAdminService
{
    private readonly IAdminRepository _adminRepository;
    private readonly IPermissionService _permissionService;
    private readonly ISearchRepository _searchRepository;

    public AdminService(
        IAdminRepository adminRepository,
        IPermissionService permissionService,
        ISearchRepository searchRepository)
    {
        _adminRepository = adminRepository;
        _permissionService = permissionService;
        _searchRepository = searchRepository;
    }

    private async Task EnsureAdminAsync(int userId)
    {
        bool isAdmin = await _permissionService
            .IsAdminAsync(userId);

        if (!isAdmin)
        {
            throw new UnauthorizedAccessException(
                "Administrator access is required."
            );
        }
    }

    public async Task<List<ApprovedProcedure>>
        GetProceduresAsync(int userId)
    {
        await EnsureAdminAsync(userId);

        return await _adminRepository
            .GetApprovedProceduresAsync();
    }

    public async Task<int> CreateSearchAsync(
        int userId,
        SearchDefinition search,
        List<SearchParameter> parameters,
        List<SearchResultColumn> columns)
    {
        await EnsureAdminAsync(userId);

        await ValidateSearchAsync(
            search,
            parameters,
            columns
        );

        search.IsActive = false;

        return await _adminRepository
            .CreateSearchAsync(
                search,
                parameters,
                columns
            );
    }

    public async Task UpdateSearchAsync(
        int userId,
        SearchDefinition search,
        List<SearchParameter> parameters,
        List<SearchResultColumn> columns)
    {
        await EnsureAdminAsync(userId);

        await ValidateSearchAsync(
            search,
            parameters,
            columns
        );

        search.IsActive = false;

        await _adminRepository.UpdateSearchAsync(
            search,
            parameters,
            columns
        );
    }

    public async Task DeactivateSearchAsync(
        int userId,
        int searchId)
    {
        await EnsureAdminAsync(userId);

        await _adminRepository
            .SetSearchStatusAsync(searchId, false);
    }

    public async Task SaveRolePermissionAsync(
        int userId,
        SearchPermission permission)
    {
        await EnsureAdminAsync(userId);

        if (!permission.CanExecute)
        {
            permission.CanExport = false;
        }

        await _adminRepository
            .SaveRolePermissionAsync(permission);
    }

    public async Task SaveUserPermissionAsync(
        int userId,
        SearchUserPermission permission)
    {
        await EnsureAdminAsync(userId);

        if (!permission.CanExecute)
        {
            permission.CanExport = false;
        }

        await _adminRepository
            .SaveUserPermissionAsync(permission);
    }

    private async Task ValidateSearchAsync(
        SearchDefinition search,
        List<SearchParameter> parameters,
        List<SearchResultColumn> columns)
    {
        if (string.IsNullOrWhiteSpace(search.SearchName))
        {
            throw new ArgumentException(
                "Search name is required."
            );
        }

        bool approved = await _searchRepository
            .IsProcedureApprovedAsync(
                search.ProcedureName,
                "Search"
            );

        if (!approved)
        {
            throw new ArgumentException(
                "Stored procedure is not approved."
            );
        }

        var categories = await _searchRepository
            .GetCategoriesAsync();

        if (!categories.Any(
            c => c.CategoryId == search.CategoryId))
        {
            throw new ArgumentException(
                "Invalid search category."
            );
        }

        var parameterNames = new HashSet<string>(
            StringComparer.OrdinalIgnoreCase
        );

        foreach (var parameter in parameters)
        {
            string name = parameter.ParameterName
                .TrimStart('@');

            if (string.IsNullOrWhiteSpace(name))
            {
                throw new ArgumentException(
                    "Parameter name is required."
                );
            }

            if (!parameterNames.Add(name))
            {
                throw new ArgumentException(
                    $"Duplicate parameter: {name}"
                );
            }

            if (string.IsNullOrWhiteSpace(
                parameter.DataType))
            {
                throw new ArgumentException(
                    "Parameter data type is required."
                );
            }

            if (string.IsNullOrWhiteSpace(
                parameter.InputType))
            {
                throw new ArgumentException(
                    "Parameter input type is required."
                );
            }
        }

        var columnNames = new HashSet<string>(
            StringComparer.OrdinalIgnoreCase
        );

        foreach (var column in columns)
        {
            if (string.IsNullOrWhiteSpace(
                column.ColumnName))
            {
                throw new ArgumentException(
                    "Column name is required."
                );
            }

            if (!columnNames.Add(column.ColumnName))
            {
                throw new ArgumentException(
                    $"Duplicate column: {column.ColumnName}"
                );
            }
        }

        if (columns.Count > 0 && !columns.Any(c => c.IsVisible))
        {
            throw new ArgumentException(
                "At least one visible column is required."
            );
        }
    }
}