using System.Text.Json;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Helpers;

public static class SearchConfigurationValidator
{
    public static void Validate(
        List<SearchParameter> parameters,
        List<SearchResultColumn> columns)
    {
        ArgumentNullException.ThrowIfNull(parameters);
        ArgumentNullException.ThrowIfNull(columns);

        var names = new HashSet<string>(
            StringComparer.OrdinalIgnoreCase);

        foreach (var parameter in parameters)
        {
            var name = parameter.ParameterName.TrimStart('@');

            if (string.IsNullOrWhiteSpace(name) ||
                !names.Add(name))
            {
                throw new ArgumentException(
                    "Invalid or duplicate parameter name.");
            }

            if (string.IsNullOrWhiteSpace(
                parameter.DisplayLabel))
            {
                throw new ArgumentException(
                    "Display label is required.");
            }

            var type = parameter.DataType.ToLowerInvariant();
            var input = parameter.InputType.ToLowerInvariant();

            string[] allowedInputs = type switch
            {
                "nvarchar" => ["textbox", "dropdown", "radio", "multiselect"],

                "varchar" or "char" or "nchar"
                    => ["textbox", "dropdown", "radio"],

                "int" or "bigint" or "decimal" or "numeric"
                    => ["number", "dropdown", "radio"],

                "date" => ["datepicker"],

                "datetime" or "datetime2"
                    => ["datetimepicker"],

                "bit" => ["checkbox", "dropdown", "radio"],

                "uniqueidentifier"
                    => ["textbox", "dropdown"],

                _ => []
            };

            if (!allowedInputs.Contains(input))
            {
                throw new ArgumentException(
                    "Unsupported data type or input type.");
            }

            if (parameter.LookupId.HasValue &&
                input != "dropdown" && input != "radio" && input != "multiselect")
            {
                throw new ArgumentException(
                    "Lookup requires a dropdown or radio input.");
            }

            if (parameter.SqlSize.HasValue &&
                parameter.SqlSize.Value != -1 &&
                parameter.SqlSize.Value <= 0)
            {
                throw new ArgumentException(
                    "Invalid SQL size.");
            }

            if (type is "decimal" or "numeric")
            {
                if (parameter.SqlPrecision is null or 0 or > 38 ||
                    parameter.SqlScale is null ||
                    parameter.SqlScale > parameter.SqlPrecision)
                {
                    throw new ArgumentException(
                        "Invalid decimal precision or scale.");
                }
            }

            if (!string.IsNullOrWhiteSpace(
                parameter.ValidationRules))
            {
                try
                {
                    using var document = JsonDocument.Parse(
                        parameter.ValidationRules);

                    if (document.RootElement.ValueKind
                        != JsonValueKind.Object)
                    {
                        throw new ArgumentException(
                            "Validation rules must be a JSON object.");
                    }
                }
                catch (JsonException)
                {
                    throw new ArgumentException(
                        "Invalid validation rules JSON.");
                }
            }

            if (parameter.DefaultValue != null)
            {
                ParameterValidator.ValidateAndConvert(
                    parameter,
                    ParameterDefaultHelper.ConvertDefault(parameter));
            }
        }

        var columnNames = new HashSet<string>(
            StringComparer.OrdinalIgnoreCase);

        foreach (var column in columns)
        {
            if (string.IsNullOrWhiteSpace(column.ColumnName) ||
                !columnNames.Add(column.ColumnName))
            {
                throw new ArgumentException(
                    "Invalid or duplicate result column.");
            }
        }

        if (columns.Count > 0 &&
            !columns.Any(c => c.IsVisible))
        {
            throw new ArgumentException(
                "At least one result column must be visible.");
        }
    }
}
