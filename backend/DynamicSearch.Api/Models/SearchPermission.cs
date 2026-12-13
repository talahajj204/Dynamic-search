namespace DynamicSearch.Api.Models;

public class SearchPermission
{
    public int PermissionId { get; set; }

    public int SearchId { get; set; }

    public int RoleId { get; set; }

    public bool CanExecute { get; set; }

    public bool CanExport { get; set; }
}