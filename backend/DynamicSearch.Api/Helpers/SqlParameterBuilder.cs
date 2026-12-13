using System.Data;
using System.Text.Json;
using Dapper;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Helpers;

public static class SqlParameterBuilder
{
    public static DynamicParameters Build(
        List<SearchParameter> configurations,
        Dictionary<string, JsonElement> inputs)
    {
        ArgumentNullException.ThrowIfNull(inputs);

        var parameters = new DynamicParameters();

        var normalizedInputs =
            new Dictionary<string, JsonElement>(
                StringComparer.OrdinalIgnoreCase
            );

        foreach (var input in inputs)
        {
            string name = input.Key.TrimStart('@');

            if (!normalizedInputs.TryAdd(name, input.Value))
            {
                throw new ArgumentException(
                    $"Duplicate parameter: {name}"
                );
            }
        }

        var allowedNames = configurations
            .Select(p => p.ParameterName.TrimStart('@'))
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        foreach (var input in normalizedInputs)
        {
            if (!allowedNames.Contains(input.Key))
            {
                throw new ArgumentException(
                    $"Unknown parameter: {input.Key}"
                );
            }
        }

        foreach (var config in configurations)
        {
            string name = config.ParameterName.TrimStart('@');

            bool hasValue = normalizedInputs.TryGetValue(
                name,
                out JsonElement inputValue
            );

            if (!hasValue)
            {
                if (config.DefaultValue != null)
                {
                    inputValue = ParameterDefaultHelper.ConvertDefault(config);
                }
                else if (config.IsRequired)
                {
                    throw new ArgumentException(
                        $"{config.DisplayLabel} is required."
                    );
                }
                else
                {
                    continue;
                }
            }

            object? convertedValue =
                ParameterValidator.ValidateAndConvert(
                    config,
                    inputValue
                );

            ValidateDecimal(config, convertedValue);

            parameters.Add(
                name: "@" + name,
                value: convertedValue,
                dbType: GetDbType(config.DataType),
                direction: ParameterDirection.Input,
                size: config.SqlSize,
                precision: config.SqlPrecision,
                scale: config.SqlScale
            );
        }

        return parameters;
    }

    private static DbType GetDbType(string dataType)
    {
        return dataType.ToLowerInvariant() switch
        {
            "nvarchar" => DbType.String,
            "varchar" => DbType.AnsiString,
            "nchar" => DbType.StringFixedLength,
            "char" => DbType.AnsiStringFixedLength,

            "int" => DbType.Int32,
            "bigint" => DbType.Int64,

            "decimal" => DbType.Decimal,
            "numeric" => DbType.Decimal,

            "bit" => DbType.Boolean,

            "date" => DbType.Date,
            "datetime" => DbType.DateTime,
            "datetime2" => DbType.DateTime2,

            "uniqueidentifier" => DbType.Guid,

            _ => throw new InvalidOperationException(
                $"Unsupported SQL data type: {dataType}"
            )
        };
    }

    private static void ValidateDecimal(
        SearchParameter config,
        object? value)
    {
        if (value is not decimal number)
        {
            return;
        }

        if (!config.SqlPrecision.HasValue ||
            !config.SqlScale.HasValue)
        {
            throw new InvalidOperationException(
                "Decimal precision and scale are required."
            );
        }

        int precision = config.SqlPrecision.Value;
        int scale = config.SqlScale.Value;

        if (precision < 1 || precision > 38 ||
            scale > precision)
        {
            throw new InvalidOperationException(
                "Invalid decimal configuration."
            );
        }

        string text = number.ToString(
            "0.############################",
            System.Globalization.CultureInfo.InvariantCulture
        ).TrimStart('-');

        string[] parts = text.Split('.');

        int integerDigits = parts[0].TrimStart('0').Length;

        int decimalDigits = parts.Length > 1
            ? parts[1].Length
            : 0;

        if (integerDigits > precision - scale ||
            decimalDigits > scale)
        {
            throw new ArgumentException(
                $"{config.DisplayLabel} exceeds the allowed precision or scale."
            );
        }
    }
}