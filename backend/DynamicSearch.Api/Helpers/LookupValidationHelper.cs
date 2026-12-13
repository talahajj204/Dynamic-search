using System.Globalization;
using System.Text.Json;
using DynamicSearch.Api.Interfaces;
using DynamicSearch.Api.Models;

namespace DynamicSearch.Api.Helpers;

public static class LookupValidationHelper
{
    public static async Task ValidateAsync(
        List<SearchParameter> configurations,
        Dictionary<string, JsonElement> inputs,
        ILookupRepository repository,
        CancellationToken cancellationToken = default)
    {
        foreach (var config in configurations)
        {
            if (!config.LookupId.HasValue)
                continue;

            var name = config.ParameterName.TrimStart('@');

            var matches = inputs.Where(x =>
                string.Equals(
                    x.Key.TrimStart('@'),
                    name,
                    StringComparison.OrdinalIgnoreCase))
                .ToList();

            if (matches.Count > 1)
                throw new ArgumentException(
                    "Duplicate parameter.");

            JsonElement value;

            if (matches.Count == 0)
            {
                if (config.DefaultValue == null)
                    continue;

                value = ParameterDefaultHelper.ConvertDefault(config);
            }
            else
            {
                value = matches[0].Value;
            }

            if (value.ValueKind == JsonValueKind.Null)
                continue;

            var lookup = await repository.GetLookupByIdAsync(
                config.LookupId.Value);

            if (lookup == null)
                throw new ArgumentException(
                    "Invalid lookup configuration.");

            var options = await repository.GetLookupOptionsAsync(
                lookup, cancellationToken);

            var allowed = options
                .Where(x => x.Value != null)
                .Select(x => Convert.ToString(
                    x.Value,
                    CultureInfo.InvariantCulture) ?? "")
                .ToHashSet(StringComparer.Ordinal);

            if (value.ValueKind == JsonValueKind.Array)
            {
                foreach (var item in value.EnumerateArray())
                {
                    if (!allowed.Contains(item.ToString()))
                        throw new ArgumentException(
                            "Invalid lookup selection.");
                }
            }
            else if (!allowed.Contains(value.ToString()))
            {
                throw new ArgumentException(
                    "Invalid lookup selection.");
            }
        }
    }
}
