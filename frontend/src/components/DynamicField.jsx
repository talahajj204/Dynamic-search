export default function DynamicField({
  parameter,
  value,
  onChange,
  options = [],
  disabled = false
}) {
  const type = parameter.inputType?.toLowerCase();
  const dataType = parameter.dataType?.toLowerCase();

  const isBoolean = dataType === "bit";

  const items = parameter.lookupId
    ? options
    : isBoolean
      ? [
          { value: true, label: "Yes" },
          { value: false, label: "No" }
        ]
      : [];

  const common = {
    id: parameter.parameterName,
    disabled,
    required: parameter.isRequired,
    placeholder: parameter.placeholder || ""
  };

  function renderInput() {
    switch (type) {
      case "dropdown":
      case "select":
        return (
          <select
            {...common}
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value="">Select an option</option>

            {items.map((item) => (
              <option
                key={String(item.value)}
                value={String(item.value)}
              >
                {item.label}
              </option>
            ))}
          </select>
        );

      case "multiselect":
        return (
          <select
            {...common}
            multiple
            value={Array.isArray(value) ? value.map(String) : []}
            onChange={(e) =>
              onChange(
                Array.from(
                  e.target.selectedOptions,
                  (option) => option.value
                )
              )
            }
          >
            {items.map((item) => (
              <option
                key={String(item.value)}
                value={String(item.value)}
              >
                {item.label}
              </option>
            ))}
          </select>
        );

      case "checkbox":
        return (
          <label className="df-checkbox">
            <input
              type="checkbox"
              disabled={disabled}
              checked={value === true || value === "true"}
              onChange={(e) => onChange(e.target.checked)}
            />
            Yes
          </label>
        );

      case "radio":
        return (
          <div className="df-radio-group">
            {items.map((item) => (
              <label key={String(item.value)}>
                <input
                  type="radio"
                  name={parameter.parameterName}
                  disabled={disabled}
                  required={parameter.isRequired}
                  checked={String(value) === String(item.value)}
                  onChange={() => onChange(item.value)}
                />
                {item.label}
              </label>
            ))}
          </div>
        );

      case "date":
      case "datepicker":
        return (
          <input
            {...common}
            type="date"
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
          />
        );

      case "number":
      case "numeric":
        return (
          <input
            {...common}
            type="number"
            step="any"
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
          />
        );

      case "textbox":
      case "text":
        return (
          <input
            {...common}
            type="text"
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
          />
        );

      default:
        return (
          <p className="df-unsupported">
            Unsupported input type: {parameter.inputType}
          </p>
        );
    }
  }

  return (
    <div className="dynamic-field">
      <style>{`
        .dynamic-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
        }

        .df-label {
          font-size: 13px;
          font-weight: 600;
          color: #183153;
        }

        .df-required {
          color: #dc2626;
          margin-left: 4px;
        }

        .dynamic-field input:not([type="checkbox"]):not([type="radio"]),
        .dynamic-field select {
          width: 100%;
          min-height: 40px;
          padding: 9px 12px;
          border: 1px solid #d5dfeb;
          border-radius: 8px;
          background: white;
          color: #183153;
          font-size: 13px;
          outline: none;
        }

        .dynamic-field input:focus,
        .dynamic-field select:focus {
          border-color: #1676d2;
          box-shadow: 0 0 0 3px #1676d215;
        }

        .dynamic-field select[multiple] {
          min-height: 100px;
        }

        .df-checkbox,
        .df-radio-group label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
        }

        .df-radio-group {
          display: flex;
          flex-wrap: wrap;
          gap: 15px;
          padding: 10px 0;
        }

        .df-unsupported {
          color: #b42318;
          font-size: 13px;
        }
      `}</style>

      <label
        className="df-label"
        htmlFor={parameter.parameterName}
      >
        {parameter.displayLabel}

        {parameter.isRequired && (
          <span className="df-required">*</span>
        )}
      </label>

      {renderInput()}
    </div>
  );
}
