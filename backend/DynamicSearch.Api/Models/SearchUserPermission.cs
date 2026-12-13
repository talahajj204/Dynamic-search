namespace DynamicSearch.Api.Models;

public class SearchUserPermission
{
    public int PermissionId { get; set; }

    public int SearchId { get; set; }

    public int UserId { get; set; }

    public bool CanExecute { get; set; }

    public bool CanExport { get; set; }
}