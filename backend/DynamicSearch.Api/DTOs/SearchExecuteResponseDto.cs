namespace DynamicSearch.Api.DTOs;

public class SearchExecuteResponseDto
{
    public int SearchId { get; set; }

    public string SearchName { get; set; } = string.Empty;

    public List<SearchResultColumnDto> Columns { get; set; } = new();

    public List<Dictionary<string, object?>> Rows { get; set; } = new();

    public int TotalRows { get; set; }

    public long DurationMs { get; set; }

    public bool CanExport { get; set; }
}