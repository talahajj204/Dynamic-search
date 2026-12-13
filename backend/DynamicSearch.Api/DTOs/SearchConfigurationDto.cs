namespace DynamicSearch.Api.DTOs;

public class SearchConfigurationDto
{
    public int SearchId { get; set; }

    public string SearchName { get; set; } = string.Empty;

    public string? Description { get; set; }

    public string CategoryName { get; set; } = string.Empty;

    public bool CanExport { get; set; }

    public List<SearchParameterDto> Parameters { get; set; } = new();

    public List<SearchResultColumnDto> ResultColumns { get; set; } = new();
}