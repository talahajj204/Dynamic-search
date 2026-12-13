using System.Text.Json;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Helpers;

public static class MultiselectHelper
{
    public static string? ConvertValue(
        SearchParameter parameter,
        JsonElement value)
    {
        if (!string.Equals(
            parameter.DataType,
            "nvarchar",
            StringComparison.OrdinalIgnoreCase))
        {
            throw new ArgumentException(
                "Multiselect requires an nvarchar parameter.");
        }

        if (value.ValueKind == JsonValueKind.Null)
        {
            if (parameter.IsRequired)
                throw new ArgumentException(
                    "Selection is required.");

            return null;
        }

        if (value.ValueKind != JsonValueKind.Array)
        {
            throw new ArgumentException(
                "Multiselect requires a JSON array.");
        }

        if (value.GetArrayLength() > 100)
        {
            throw new ArgumentException(
                "Too many selected values.");
        }

        var values = new HashSet<string>(
            StringComparer.Ordinal);

        foreach (var item in value.EnumerateArray())
        {
            if (item.ValueKind != JsonValueKind.String &&
                item.ValueKind != JsonValueKind.Number)
            {
                throw new ArgumentException(
                    "Invalid selected value.");
            }

            var text = item.ToString();

            if (string.IsNullOrWhiteSpace(text) ||
                text.Length > 200)
            {
                throw new ArgumentException(
                    "Invalid selected value.");
            }

            values.Add(text);
        }

        if (values.Count == 0)
        {
            if (parameter.IsRequired)
                throw new ArgumentException(
                    "Selection is required.");

            return null;
        }

        string json = JsonSerializer.Serialize(values);

        if (parameter.SqlSize is > 0 &&
            json.Length > parameter.SqlSize.Value)
        {
            throw new ArgumentException(
                "Selected values exceed SQL size.");
        }

        return json;
    }
}
