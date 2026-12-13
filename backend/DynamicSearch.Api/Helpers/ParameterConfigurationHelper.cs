using DynamicSearch.Api.DTOs;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Helpers;

public static class ParameterConfigurationHelper
{
    public static SearchParameter Generate(
        ProcedureParameterDto parameter)
    {
        if (parameter.IsOutput)
        {
            throw new ArgumentException(
                "Output parameters are not supported.");
        }

        return new SearchParameter
        {
            ParameterName = parameter.ParameterName,

            DisplayLabel = GenerateLabel(
                parameter.ParameterName),

            DataType = parameter.DataType,

            InputType = GetInputType(
                parameter.DataType),

            IsRequired = false,

            DefaultValue = null,

            Placeholder = "Enter " +
                GenerateLabel(parameter.ParameterName),

            DisplayOrder = parameter.ParameterId,

            SqlSize = parameter.SqlSize,

            SqlPrecision = parameter.SqlPrecision,

            SqlScale = parameter.SqlScale
        };
    }

    private static string GetInputType(string dataType)
    {
        return dataType.ToLowerInvariant() switch
        {
            "nvarchar" => "textbox",
            "varchar" => "textbox",
            "char" => "textbox",
            "nchar" => "textbox",
            "int" => "number",
            "bigint" => "number",
            "decimal" => "number",
            "numeric" => "number",
            "date" => "datepicker",
            "datetime" => "datetimepicker",
            "datetime2" => "datetimepicker",
            "bit" => "checkbox",
            "uniqueidentifier" => "textbox",

            _ => throw new ArgumentException(
                $"Unsupported SQL type: {dataType}")
        };
    }

    private static string GenerateLabel(string name)
    {
        name = name.TrimStart('@');

        return System.Text.RegularExpressions.Regex.Replace(
            name,
            "([a-z0-9])([A-Z])",
            "$1 $2");
    }
}
