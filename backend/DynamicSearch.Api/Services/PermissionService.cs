using DynamicSearch.Api.Interfaces;

namespace DynamicSearch.Api.Services;

public class PermissionService : IPermissionService
{
    private readonly IPermissionRepository _permissionRepository;
    private readonly IAuthRepository _authRepository;

    public PermissionService(
        IPermissionRepository permissionRepository,
        IAuthRepository authRepository)
    {
        _permissionRepository = permissionRepository;
        _authRepository = authRepository;
    }

    public async Task<bool> CanExecuteAsync(
        int userId,
        int searchId)
    {
        var user = await _authRepository
            .GetUserByIdAsync(userId);

        if (user == null)
        {
            return false;
        }

        var userPermission = await _permissionRepository
            .GetUserPermissionAsync(userId, searchId);

        if (userPermission != null)
        {
            return userPermission.CanExecute;
        }

        var rolePermissions = await _permissionRepository
            .GetRolePermissionsAsync(userId, searchId);

        return rolePermissions.Any(p => p.CanExecute);
    }

    public async Task<bool> CanExportAsync(
        int userId,
        int searchId)
    {
        var user = await _authRepository
            .GetUserByIdAsync(userId);

        if (user == null)
        {
            return false;
        }

        var userPermission = await _permissionRepository
            .GetUserPermissionAsync(userId, searchId);

        if (userPermission != null)
        {
            return userPermission.CanExecute &&
                   userPermission.CanExport;
        }

        var rolePermissions = await _permissionRepository
            .GetRolePermissionsAsync(userId, searchId);

        return rolePermissions.Any(
            p => p.CanExecute && p.CanExport
        );
    }

    public async Task<bool> IsAdminAsync(int userId)
    {
        var user = await _authRepository
            .GetUserByIdAsync(userId);

        if (user == null)
        {
            return false;
        }

        var roles = await _authRepository
            .GetUserRolesAsync(userId);

        return roles.Any(role =>
            string.Equals(
                role,
                "Admin",
                StringComparison.OrdinalIgnoreCase
            )
        );
    }
}