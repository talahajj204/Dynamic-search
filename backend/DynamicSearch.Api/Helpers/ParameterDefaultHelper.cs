
using System.Text.Json;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Helpers;

public static class ParameterDefaultHelper
{
    public static JsonElement ConvertDefault(
        SearchParameter parameter)
    {
        if (string.Equals(
            parameter.InputType,
            "multiselect",
            StringComparison.OrdinalIgnoreCase))
        {
            try
            {
                using var document = JsonDocument.Parse(
                    parameter.DefaultValue ?? "null");

                return document.RootElement.Clone();
            }
            catch (JsonException)
            {
                throw new ArgumentException(
                    "Invalid multiselect default value.");
            }
        }

        return JsonSerializer.SerializeToElement(
            parameter.DefaultValue);
    }
}
