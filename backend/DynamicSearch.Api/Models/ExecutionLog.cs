namespace DynamicSearch.Api.Models;

public class ExecutionLog
{
    public int LogId { get; set; }

    public int SearchId { get; set; }

    public int UserId { get; set; }

    public DateTime ExecutedAt { get; set; }

    public long DurationMs { get; set; }

    public string Status { get; set; } = string.Empty;

    public int? ResultCount { get; set; }

    public string? ErrorMessage { get; set; }
}