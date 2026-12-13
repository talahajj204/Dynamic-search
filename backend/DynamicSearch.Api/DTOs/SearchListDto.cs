namespace DynamicSearch.Api.DTOs;

public class SearchListDto
{
    public int SearchId { get; set; }

    public string SearchName { get; set; } = string.Empty;

    public string? Description { get; set; }

    public int CategoryId { get; set; }

    public string CategoryName { get; set; } = string.Empty;

    public int DisplayOrder { get; set; }

    public bool CanExport { get; set; }
}