using System.Data;
using System.Text.RegularExpressions;
using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Helpers;

public static class ResultColumnHelper
{
    public static List<SearchResultColumnDto> Generate(
        IDataReader reader,
        List<SearchResultColumn> configurations)
    {
        var columns = new List<SearchResultColumnDto>();

        var names = new HashSet<string>(
            StringComparer.OrdinalIgnoreCase);

        for (int i = 0; i < reader.FieldCount; i++)
        {
            string columnName = reader.GetName(i);

            if (string.IsNullOrWhiteSpace(columnName)
                || !names.Add(columnName))
            {
                throw new InvalidOperationException(
                    "Invalid or duplicate result column.");
            }

            var config = configurations.FirstOrDefault(c =>
                string.Equals(
                    c.ColumnName,
                    columnName,
                    StringComparison.OrdinalIgnoreCase));

            if (config != null && !config.IsVisible)
                continue;

            columns.Add(new SearchResultColumnDto
            {
                ColumnName = columnName,

                DisplayLabel = config?.DisplayLabel
                    ?? GenerateLabel(columnName),

                Format = config?.Format
                    ?? DetectFormat(reader.GetFieldType(i)),

                IsVisible = true,

                DisplayOrder = config?.DisplayOrder
                    ?? i + 1
            });
        }

        foreach (var config in configurations)
        {
            if (!names.Contains(config.ColumnName))
            {
                throw new InvalidOperationException(
                    "Configured result column not found.");
            }
        }

        return columns
            .OrderBy(c => c.DisplayOrder)
            .ToList();
    }

    private static string GenerateLabel(string name)
    {
        return Regex.Replace(
            name.Replace("_", " "),
            "([a-z0-9])([A-Z])",
            "$1 $2");
    }

    private static string DetectFormat(Type type)
    {
        if (type == typeof(DateTime))
            return "datetime";

        if (type == typeof(DateOnly))
            return "date";

        if (type == typeof(bool))
            return "boolean";

        if (type == typeof(int)
            || type == typeof(long)
            || type == typeof(short)
            || type == typeof(byte)
            || type == typeof(decimal)
            || type == typeof(double)
            || type == typeof(float))
        {
            return "number";
        }

        return "text";
    }
}
