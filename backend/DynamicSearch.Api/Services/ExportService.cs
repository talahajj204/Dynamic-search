using System.Globalization;
using System.Text;
using ClosedXML.Excel;
using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Interfaces;

namespace DynamicSearch.Api.Services;

public class ExportService : IExportService
{
    private readonly ISearchExecutionService _executionService;
    private readonly IPermissionService _permissionService;

    public ExportService(
        ISearchExecutionService executionService,
        IPermissionService permissionService)
    {
        _executionService = executionService;
        _permissionService = permissionService;
    }

    private async Task<SearchExecuteResponseDto>
        GetExportDataAsync(
            int searchId,
            int userId,
            SearchExecuteRequestDto request,
            CancellationToken cancellationToken)
    {
        bool canExport = await _permissionService
            .CanExportAsync(userId, searchId);

        if (!canExport)
        {
            throw new UnauthorizedAccessException(
                "You do not have export permission."
            );
        }

        var result = await _executionService
            .ExecuteAsync(
                searchId,
                userId,
                request,
                cancellationToken
            );

        if (!result.CanExport)
        {
            throw new UnauthorizedAccessException(
                "Export permission is not available."
            );
        }

        return result;
    }

    public async Task<byte[]> ExportCsvAsync(
        int searchId,
        int userId,
        SearchExecuteRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var result = await GetExportDataAsync(
            searchId,
            userId,
            request,
            cancellationToken
        );

        var columns = result.Columns
            .Where(c => c.IsVisible)
            .OrderBy(c => c.DisplayOrder)
            .ToList();

        var csv = new StringBuilder();

        csv.AppendLine(
            string.Join(
                ",",
                columns.Select(
                    c => EscapeCsv(c.DisplayLabel)
                )
            )
        );

        foreach (var row in result.Rows)
        {
            cancellationToken.ThrowIfCancellationRequested();

            var values = columns.Select(column =>
            {
                row.TryGetValue(
                    column.ColumnName,
                    out var value
                );

                return EscapeCsv(value);
            });

            csv.AppendLine(
                string.Join(",", values)
            );
        }

        var encoding = new UTF8Encoding(true);

        return encoding.GetPreamble()
            .Concat(encoding.GetBytes(csv.ToString()))
            .ToArray();
    }

    public async Task<byte[]> ExportExcelAsync(
        int searchId,
        int userId,
        SearchExecuteRequestDto request,
        CancellationToken cancellationToken = default)
    {
        var result = await GetExportDataAsync(
            searchId,
            userId,
            request,
            cancellationToken
        );

        var columns = result.Columns
            .Where(c => c.IsVisible)
            .OrderBy(c => c.DisplayOrder)
            .ToList();

        using var workbook = new XLWorkbook();

        var worksheet = workbook.Worksheets
            .Add("Search Results");

        for (int i = 0; i < columns.Count; i++)
        {
            worksheet.Cell(1, i + 1).Value =
                columns[i].DisplayLabel;
        }

        var header = worksheet.Range(
            1,
            1,
            1,
            columns.Count
        );

        header.Style.Font.Bold = true;

        header.Style.Fill.BackgroundColor =
            XLColor.DarkBlue;

        header.Style.Font.FontColor =
            XLColor.White;

        for (int i = 0; i < result.Rows.Count; i++)
        {
            cancellationToken.ThrowIfCancellationRequested();

            var row = result.Rows[i];

            for (int j = 0; j < columns.Count; j++)
            {
                row.TryGetValue(
                    columns[j].ColumnName,
                    out var value
                );

                var cell = worksheet.Cell(
                    i + 2,
                    j + 1
                );

                switch (value)
                {
                    case null:
                        break;

                    case int number:
                        cell.Value = number;
                        break;

                    case long number:
                        cell.Value = number.ToString(
                            CultureInfo.InvariantCulture
                        );
                        break;

                    case decimal number:
                        cell.Value = (double)number;
                        break;

                    case double number:
                        cell.Value = number;
                        break;

                    case bool boolean:
                        cell.Value = boolean;
                        break;

                    case DateTime date:
                        cell.Value = date;

                        cell.Style.DateFormat.Format =
                            "yyyy-mm-dd";

                        break;

                    default:
                        cell.Value = FormatValue(value);
                        break;
                }
            }
        }

        worksheet.SheetView.FreezeRows(1);

        worksheet.Columns().AdjustToContents();

        foreach (var column in worksheet.ColumnsUsed())
        {
            column.Width = Math.Min(column.Width, 60);
        }

        using var stream = new MemoryStream();

        workbook.SaveAs(stream);

        return stream.ToArray();
    }

    private static string FormatValue(object? value)
    {
        return value switch
        {
            null => string.Empty,

            DateTime date => date.ToString(
                "yyyy-MM-dd HH:mm:ss",
                CultureInfo.InvariantCulture
            ),

            IFormattable formattable =>
                formattable.ToString(
                    null,
                    CultureInfo.InvariantCulture
                ) ?? string.Empty,

            _ => value.ToString() ?? string.Empty
        };
    }

    private static string EscapeCsv(object? value)
    {
        string text = FormatValue(value);

        string trimmed = text.TrimStart();

        if (value is string &&
            (
                text.StartsWith("\t") ||
                text.StartsWith("\r") ||
                text.StartsWith("\n") ||
                trimmed.StartsWith("=") ||
                trimmed.StartsWith("+") ||
                trimmed.StartsWith("-") ||
                trimmed.StartsWith("@")
            ))
        {
            text = "'" + text;
        }

        text = text.Replace("\"", "\"\"");

        return "\"" + text + "\"";
    }
}