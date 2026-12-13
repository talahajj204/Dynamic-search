namespace DynamicSearch.Api.DTOs;

public class SearchResultColumnDto
{
    public string ColumnName { get; set; } = string.Empty;

    public string DisplayLabel { get; set; } = string.Empty;

    public string? Format { get; set; }

    public bool IsVisible { get; set; }

    public int DisplayOrder { get; set; }
}