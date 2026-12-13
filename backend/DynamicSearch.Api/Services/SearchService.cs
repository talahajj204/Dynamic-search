using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Interfaces;

namespace DynamicSearch.Api.Services;

public class SearchService : ISearchService
{
    private readonly ISearchRepository _searchRepository;
    private readonly IPermissionService _permissionService;

    public SearchService(
        ISearchRepository searchRepository,
        IPermissionService permissionService)
    {
        _searchRepository = searchRepository;
        _permissionService = permissionService;
    }

    public async Task<List<SearchListDto>> GetSearchesAsync(
        int userId)
    {
        var searches = await _searchRepository
            .GetAllSearchesAsync();

        var categories = await _searchRepository
            .GetCategoriesAsync();

        var result = new List<SearchListDto>();

        foreach (var search in searches)
        {
            var category = categories.FirstOrDefault(
                c => c.CategoryId == search.CategoryId
            );

            if (category == null)
            {
                continue;
            }

            bool canExecute = await _permissionService
                .CanExecuteAsync(userId, search.SearchId);

            if (!canExecute)
            {
                continue;
            }

            bool isApproved = await _searchRepository
                .IsProcedureApprovedAsync(
                    search.ProcedureName,
                    "Search"
                );

            if (!isApproved)
            {
                continue;
            }

            bool canExport = await _permissionService
                .CanExportAsync(userId, search.SearchId);

            result.Add(new SearchListDto
            {
                SearchId = search.SearchId,
                SearchName = search.SearchName,
                Description = search.Description,
                CategoryId = search.CategoryId,
                CategoryName = category.CategoryName,
                DisplayOrder = search.DisplayOrder,
                CanExport = canExport
            });
        }

        return result
            .OrderBy(s => s.DisplayOrder)
            .ToList();
    }

    public async Task<SearchConfigurationDto>
        GetConfigurationAsync(
            int searchId,
            int userId)
    {
        var search = await _searchRepository
            .GetSearchByIdAsync(searchId);

        if (search == null)
        {
            throw new KeyNotFoundException(
                "Search not found."
            );
        }

        var categories = await _searchRepository
            .GetCategoriesAsync();

        var category = categories.FirstOrDefault(
            c => c.CategoryId == search.CategoryId
        );

        if (category == null)
        {
            throw new KeyNotFoundException(
                "Search category not available."
            );
        }

        bool canExecute = await _permissionService
            .CanExecuteAsync(userId, searchId);

        if (!canExecute)
        {
            throw new UnauthorizedAccessException(
                "You do not have permission to access this search."
            );
        }

        bool isApproved = await _searchRepository
            .IsProcedureApprovedAsync(
                search.ProcedureName,
                "Search"
            );

        if (!isApproved)
        {
            throw new InvalidOperationException(
                "Search is not available."
            );
        }

        bool canExport = await _permissionService
            .CanExportAsync(userId, searchId);

        var parameters = await _searchRepository
            .GetParametersAsync(searchId);

        var columns = await _searchRepository
            .GetResultColumnsAsync(searchId);

        return new SearchConfigurationDto
        {
            SearchId = search.SearchId,
            SearchName = search.SearchName,
            Description = search.Description,
            CategoryName = category.CategoryName,
            CanExport = canExport,

            Parameters = parameters
                .OrderBy(p => p.DisplayOrder)
                .Select(p => new SearchParameterDto
                {
                    ParameterName = p.ParameterName,
                    DisplayLabel = p.DisplayLabel,
                    DataType = p.DataType,
                    InputType = p.InputType,
                    IsRequired = p.IsRequired,
                    DefaultValue = p.DefaultValue,
                    Placeholder = p.Placeholder,
                    ValidationRules = p.ValidationRules,
                    DisplayOrder = p.DisplayOrder,
                    LookupId = p.LookupId
                })
                .ToList(),

            ResultColumns = columns
                .Where(c => c.IsVisible)
                .OrderBy(c => c.DisplayOrder)
                .Select(c => new SearchResultColumnDto
                {
                    ColumnName = c.ColumnName,
                    DisplayLabel = c.DisplayLabel,
                    Format = c.Format,
                    IsVisible = c.IsVisible,
                    DisplayOrder = c.DisplayOrder
                })
                .ToList()
        };
    }
}