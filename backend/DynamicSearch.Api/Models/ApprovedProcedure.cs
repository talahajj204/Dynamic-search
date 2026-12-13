namespace DynamicSearch.Api.Models;

public class ApprovedProcedure
{
    public int ProcedureId { get; set; }

    public string ProcedureName { get; set; } = string.Empty;

    public string ProcedureType { get; set; } = string.Empty;

    public bool IsActive { get; set; }
}