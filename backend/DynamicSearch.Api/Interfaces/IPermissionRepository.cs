using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Interfaces;

public interface IPermissionRepository
{
    Task<List<SearchPermission>> GetRolePermissionsAsync(
        int userId,
        int searchId
    );

    Task<SearchUserPermission?> GetUserPermissionAsync(
        int userId,
        int searchId
    );
}