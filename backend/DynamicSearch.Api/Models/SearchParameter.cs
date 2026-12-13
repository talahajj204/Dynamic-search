namespace DynamicSearch.Api.Models;

public class SearchParameter
{
    public int ParameterId { get; set; }

    public int SearchId { get; set; }

    public string ParameterName { get; set; } = string.Empty;

    public string DisplayLabel { get; set; } = string.Empty;

    public string DataType { get; set; } = string.Empty;

    public string InputType { get; set; } = string.Empty;

    public bool IsRequired { get; set; }

    public string? DefaultValue { get; set; }

    public string? Placeholder { get; set; }

    public string? ValidationRules { get; set; }

    public int DisplayOrder { get; set; }

    public int? LookupId { get; set; }

    public int? SqlSize { get; set; }

    public byte? SqlPrecision { get; set; }

    public byte? SqlScale { get; set; }
}