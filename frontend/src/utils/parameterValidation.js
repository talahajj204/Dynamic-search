export function validateParameters(fields, values) {
  const parameters = {};

  for (const field of fields) {
    const name = field.parameterName;
    const label = field.displayLabel || name;
    const value = values[name];

    const empty =
      value === undefined ||
      value === null ||
      (typeof value === "string" && value.trim() === "") ||
      (Array.isArray(value) && value.length === 0);

    if (empty) {
      if (field.isRequired) {
        throw new Error(`${label} is required.`);
      }

      if (value === null) {
        parameters[name] = null;
      }

      continue;
    }

    const rules = field.validationRules
      ? typeof field.validationRules === "string"
        ? JSON.parse(field.validationRules)
        : field.validationRules
      : {};

    const dataType = field.dataType?.toLowerCase();

    const numericTypes = [
      "int", "bigint", "smallint", "tinyint",
      "decimal", "numeric", "float", "real",
      "money", "smallmoney"
    ];

    const integerTypes = [
      "int", "bigint", "smallint", "tinyint"
    ];

    if (numericTypes.includes(dataType)) {
      const number = Number(value);

      if (!Number.isFinite(number)) {
        throw new Error(`${label} must be a valid number.`);
      }

      if (
        integerTypes.includes(dataType) &&
        !/^[+-]?\d+$/.test(String(value))
      ) {
        throw new Error(`${label} must be an integer.`);
      }

      if (rules.min != null && number < Number(rules.min)) {
        throw new Error(
          `${label} must be at least ${rules.min}.`
        );
      }

      if (rules.max != null && number > Number(rules.max)) {
        throw new Error(
          `${label} must not exceed ${rules.max}.`
        );
      }
    }

    if (typeof value === "string") {
      if (
        rules.minLength != null &&
        value.length < rules.minLength
      ) {
        throw new Error(
          `${label} must contain at least ${rules.minLength} characters.`
        );
      }

      if (
        rules.maxLength != null &&
        value.length > rules.maxLength
      ) {
        throw new Error(
          `${label} must not exceed ${rules.maxLength} characters.`
        );
      }
    }

    parameters[name] = value;
  }

  return parameters;
}
