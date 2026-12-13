using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.DTOs;

public class AdminSearchRequestDto
{
    public SearchDefinition Search { get; set; } = new();

    public List<SearchParameter> Parameters { get; set; }
        = new();

    public List<SearchResultColumn> ResultColumns { get; set; }
        = new();
}