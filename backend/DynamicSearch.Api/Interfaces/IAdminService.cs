using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Interfaces;

public interface IAdminService
{
    Task<List<ApprovedProcedure>> GetProceduresAsync(
        int userId
    );

    Task<int> CreateSearchAsync(
        int userId,
        SearchDefinition search,
        List<SearchParameter> parameters,
        List<SearchResultColumn> columns
    );

    Task UpdateSearchAsync(
        int userId,
        SearchDefinition search,
        List<SearchParameter> parameters,
        List<SearchResultColumn> columns
    );

    Task DeactivateSearchAsync(
        int userId,
        int searchId
    );

    Task SaveRolePermissionAsync(
        int userId,
        SearchPermission permission
    );

    Task SaveUserPermissionAsync(
        int userId,
        SearchUserPermission permission
    );
}