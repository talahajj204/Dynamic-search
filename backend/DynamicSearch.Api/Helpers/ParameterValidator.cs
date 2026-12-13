using System.Globalization;
using System.Text.Json;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Helpers;

public static class ParameterValidator
{
    public static object? ValidateAndConvert(
        SearchParameter parameter,
        JsonElement value)
    {

        if (string.Equals(
            parameter.InputType,
            "multiselect",
            StringComparison.OrdinalIgnoreCase))
        {
            return MultiselectHelper.ConvertValue(
                parameter, value);
        }

        if (value.ValueKind == JsonValueKind.Null ||
            value.ValueKind == JsonValueKind.Undefined)
        {
            if (parameter.IsRequired)
            {
                throw new ArgumentException(
                    $"{parameter.DisplayLabel} is required."
                );
            }

            return null;
        }

        if (value.ValueKind == JsonValueKind.Array ||
            value.ValueKind == JsonValueKind.Object)
        {
            throw new ArgumentException(
                $"{parameter.DisplayLabel} has an invalid value."
            );
        }

        string input = value.ToString();

        if (string.IsNullOrWhiteSpace(input))
        {
            if (parameter.IsRequired)
            {
                throw new ArgumentException(
                    $"{parameter.DisplayLabel} is required."
                );
            }

            return null;
        }

        object result;

        switch (parameter.DataType.ToLowerInvariant())
        {
            case "nvarchar":
            case "varchar":
            case "nchar":
            case "char":

                if (parameter.SqlSize.HasValue &&
                    parameter.SqlSize.Value > 0 &&
                    input.Length > parameter.SqlSize.Value)
                {
                    throw new ArgumentException(
                        $"{parameter.DisplayLabel} is too long."
                    );
                }

                result = input;
                break;

            case "int":

                if (!int.TryParse(
                    input,
                    NumberStyles.Integer,
                    CultureInfo.InvariantCulture,
                    out int intValue))
                {
                    throw new ArgumentException(
                        $"{parameter.DisplayLabel} must be an integer."
                    );
                }

                result = intValue;
                break;

            case "bigint":

                if (!long.TryParse(
                    input,
                    NumberStyles.Integer,
                    CultureInfo.InvariantCulture,
                    out long longValue))
                {
                    throw new ArgumentException(
                        $"{parameter.DisplayLabel} must be a valid number."
                    );
                }

                result = longValue;
                break;

            case "decimal":
            case "numeric":

                if (!decimal.TryParse(
                    input,
                    NumberStyles.AllowLeadingSign |
                    NumberStyles.AllowDecimalPoint,
                    CultureInfo.InvariantCulture,
                    out decimal decimalValue))
                {
                    throw new ArgumentException(
                        $"{parameter.DisplayLabel} must be a decimal number."
                    );
                }

                result = decimalValue;
                break;

            case "bit":

                if (bool.TryParse(input, out bool boolValue))
                {
                    result = boolValue;
                }
                else if (input == "1" || input == "0")
                {
                    result = input == "1";
                }
                else
                {
                    throw new ArgumentException(
                        $"{parameter.DisplayLabel} must be true or false."
                    );
                }

                break;

            case "date":

                if (!DateTime.TryParseExact(
                    input,
                    "yyyy-MM-dd",
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None,
                    out DateTime dateValue))
                {
                    throw new ArgumentException(
                        $"{parameter.DisplayLabel} must be a valid date."
                    );
                }

                result = dateValue.Date;
                break;

            case "datetime":
            case "datetime2":

                if (!DateTime.TryParse(
                    input,
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.RoundtripKind,
                    out DateTime dateTimeValue))
                {
                    throw new ArgumentException(
                        $"{parameter.DisplayLabel} must be a valid date and time."
                    );
                }

                result = dateTimeValue;
                break;

            case "uniqueidentifier":

                if (!Guid.TryParse(input, out Guid guidValue))
                {
                    throw new ArgumentException(
                        $"{parameter.DisplayLabel} must be a valid GUID."
                    );
                }

                result = guidValue;
                break;

            default:

                throw new InvalidOperationException(
                    $"Unsupported data type: {parameter.DataType}"
                );
        }

        ValidateRules(parameter, result);

        return result;
    }

    private static void ValidateRules(
        SearchParameter parameter,
        object value)
    {
        if (string.IsNullOrWhiteSpace(parameter.ValidationRules))
        {
            return;
        }

        using var document = JsonDocument.Parse(
            parameter.ValidationRules
        );

        var rules = document.RootElement;

        if (rules.ValueKind != JsonValueKind.Object)
        {
            throw new InvalidOperationException(
                "Invalid validation rules configuration."
            );
        }

        foreach (var rule in rules.EnumerateObject())
        {
            switch (rule.Name)
            {
                case "min":

                    if (value is not int &&
                        value is not long &&
                        value is not decimal)
                    {
                        throw new InvalidOperationException(
                            "Minimum requires a numeric parameter."
                        );
                    }

                    decimal min = rule.Value.GetDecimal();

                    if (Convert.ToDecimal(value) < min)
                    {
                        throw new ArgumentException(
                            $"{parameter.DisplayLabel} must be at least {min}."
                        );
                    }

                    break;

                case "max":

                    if (value is not int &&
                        value is not long &&
                        value is not decimal)
                    {
                        throw new InvalidOperationException(
                            "Maximum requires a numeric parameter."
                        );
                    }

                    decimal max = rule.Value.GetDecimal();

                    if (Convert.ToDecimal(value) > max)
                    {
                        throw new ArgumentException(
                            $"{parameter.DisplayLabel} must not exceed {max}."
                        );
                    }

                    break;

                case "minLength":

                    if (value is not string minText)
                    {
                        throw new InvalidOperationException(
                            "Minimum length requires a text parameter."
                        );
                    }

                    if (minText.Length < rule.Value.GetInt32())
                    {
                        throw new ArgumentException(
                            $"{parameter.DisplayLabel} is too short."
                        );
                    }

                    break;

                case "maxLength":

                    if (value is not string maxText)
                    {
                        throw new InvalidOperationException(
                            "Maximum length requires a text parameter."
                        );
                    }

                    if (maxText.Length > rule.Value.GetInt32())
                    {
                        throw new ArgumentException(
                            $"{parameter.DisplayLabel} is too long."
                        );
                    }

                    break;

                default:

                    throw new InvalidOperationException(
                        $"Unsupported validation rule: {rule.Name}"
                    );
            }
        }
    }
}