using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Interfaces;

public interface IAdminRepository
{
    Task<List<ApprovedProcedure>> GetApprovedProceduresAsync();

    Task<int> CreateSearchAsync(
        SearchDefinition search,
        List<SearchParameter> parameters,
        List<SearchResultColumn> columns
    );

    Task UpdateSearchAsync(
        SearchDefinition search,
        List<SearchParameter> parameters,
        List<SearchResultColumn> columns
    );

    Task SetSearchStatusAsync(
        int searchId,
        bool isActive
    );

    Task SaveRolePermissionAsync(
        SearchPermission permission
    );

    Task SaveUserPermissionAsync(
        SearchUserPermission permission
    );
}