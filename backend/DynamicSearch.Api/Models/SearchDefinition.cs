namespace DynamicSearch.Api.Models;

public class SearchDefinition
{
    public int SearchId { get; set; }

    public string SearchName { get; set; } = string.Empty;

    public string? Description { get; set; }

    public string ProcedureName { get; set; } = string.Empty;

    public int CategoryId { get; set; }

    public bool IsActive { get; set; }

    public int DisplayOrder { get; set; }
}