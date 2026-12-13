namespace DynamicSearch.Api.Models;

public class SearchResultColumn
{
    public int ColumnId { get; set; }

    public int SearchId { get; set; }

    public string ColumnName { get; set; } = string.Empty;

    public string DisplayLabel { get; set; } = string.Empty;

    public string? Format { get; set; }

    public bool IsVisible { get; set; }

    public int DisplayOrder { get; set; }
}