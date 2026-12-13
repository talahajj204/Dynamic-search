namespace DynamicSearch.Api.DTOs;

public class ProcedureParameterDto
{
    public int ParameterId { get; set; }

    public string ParameterName { get; set; } = string.Empty;

    public string DataType { get; set; } = string.Empty;

    public int? SqlSize { get; set; }

    public byte? SqlPrecision { get; set; }

    public byte? SqlScale { get; set; }

    public bool IsOutput { get; set; }
}
