namespace DynamicSearch.Api.Interfaces;

public interface IPermissionService
{
    Task<bool> CanExecuteAsync(
        int userId,
        int searchId
    );

    Task<bool> CanExportAsync(
        int userId,
        int searchId
    );

    Task<bool> IsAdminAsync(int userId);
}