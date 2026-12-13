namespace DynamicSearch.Api.Models;

public class SearchLookup
{
    public int LookupId { get; set; }

    public string LookupName { get; set; } = string.Empty;

    public string ProcedureName { get; set; } = string.Empty;

    public string ValueField { get; set; } = string.Empty;

    public string DisplayField { get; set; } = string.Empty;
}