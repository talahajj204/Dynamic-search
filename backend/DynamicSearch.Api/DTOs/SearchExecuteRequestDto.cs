using System.Text.Json;

namespace DynamicSearch.Api.DTOs;

public class SearchExecuteRequestDto
{
    public Dictionary<string, JsonElement> Parameters { get; set; } = new();
}