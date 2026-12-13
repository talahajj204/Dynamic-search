import ExportButtons from "../components/ExportButtons";
import { validateParameters } from "../utils/parameterValidation";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Search,
  RotateCcw,
  LoaderCircle,
  AlertCircle,
  SlidersHorizontal
} from "lucide-react";

import {
  getSearches,
  getSearchConfiguration,
  executeSearch,
  getLookupOptions
} from "../services/searchService";

import DynamicField from "../components/DynamicField";
import ResultsTable from "../components/ResultsTable";

function getDefaults(parameters) {
  const defaults = {};

  for (const parameter of parameters) {
    if (parameter.defaultValue == null) continue;

    let value = parameter.defaultValue;

    if (parameter.inputType?.toLowerCase() === "multiselect") {
      value = JSON.parse(value);
    }

    defaults[parameter.parameterName] = value;
  }

  return defaults;
}

export default function SearchPage() {
  const navigate = useNavigate();
  const { searchId } = useParams();

  const [searches, setSearches] = useState([]);
  const [configuration, setConfiguration] = useState(null);
  const [values, setValues] = useState({});
  const [lookups, setLookups] = useState({});
  const [result, setResult] = useState(null);
  const [executedParameters, setExecutedParameters] = useState({});
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");
      setResult(null);
      setConfiguration(null);
      setValues({});
      setLookups({});

      try {
        const list = await getSearches();

        if (!active) return;

        setSearches(list);

        if (!searchId) return;

        const config = await getSearchConfiguration(searchId);

        const lookupIds = [
          ...new Set(
            config.parameters
              .map((parameter) => parameter.lookupId)
              .filter(Boolean)
          )
        ];

        const entries = await Promise.all(
          lookupIds.map(async (id) => [
            id,
            await getLookupOptions(id)
          ])
        );

        if (!active) return;

        setConfiguration(config);
        setValues(getDefaults(config.parameters));
        setLookups(Object.fromEntries(entries));

      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load search configuration."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [searchId]);

  function changeValue(name, value) {
    setValues((previous) => ({
      ...previous,
      [name]: value
    }));

    setResult(null);
  }

  async function handleSearch(e) {
    e.preventDefault();

    setExecuting(true);
    setError("");
    setResult(null);

    try {
      const parameters = validateParameters(
        configuration.parameters,
        values
      );

      const response = await executeSearch(
        configuration.searchId,
        parameters
      );

      setExecutedParameters(parameters);
      setResult(response);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Search execution failed."
      );
    } finally {
      setExecuting(false);
    }
  }

  function handleReset() {
    setValues(getDefaults(configuration.parameters));
    setResult(null);
    setError("");
  }

  const parameters = [
    ...(configuration?.parameters || [])
  ].sort((a, b) => a.displayOrder - b.displayOrder);

  const unsupported = parameters.some((parameter) =>
    ![
      "textbox", "text", "number", "numeric",
      "date", "datepicker", "dropdown", "select",
      "multiselect", "checkbox", "radio"
    ].includes(parameter.inputType?.toLowerCase())
  );

  return (
    <div className="dynamic-search-page">

      <style>{`
        .dynamic-search-page {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .dsp-heading h1 {
          margin: 0 0 7px;
          font-size: 24px;
          color: #08275b;
        }

        .dsp-heading p {
          margin: 0;
          font-size: 13px;
          color: #64748b;
        }

        .dsp-card {
          background: white;
          border: 1px solid #e3eaf3;
          border-radius: 12px;
          padding: 20px;
        }

        .dsp-card h2 {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 16px;
          color: #083b82;
          margin: 0 0 17px;
        }

        .dsp-select {
          width: 100%;
          max-width: 450px;
          min-height: 42px;
          border: 1px solid #d5dfeb;
          border-radius: 8px;
          background: white;
          padding: 10px 12px;
          font-size: 14px;
          color: #183153;
        }

        .dsp-description {
          color: #64748b;
          font-size: 13px;
          line-height: 1.6;
          margin: 14px 0 0;
        }

        .dsp-fields {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }

        .dsp-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          padding-top: 20px;
          margin-top: 20px;
          border-top: 1px solid #e3eaf3;
        }

        .dsp-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 8px;
          border: 1px solid #083b82;
          background: #083b82;
          color: white;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .dsp-button.secondary {
          background: white;
          border-color: #d5dfeb;
          color: #475569;
        }

        .dsp-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .dsp-error {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px;
          background: #fff1f1;
          border: 1px solid #fecaca;
          border-radius: 9px;
          color: #b42318;
          font-size: 13px;
        }

        .dsp-state {
          padding: 35px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          text-align: center;
          color: #64748b;
          font-size: 13px;
        }

        .dsp-spin {
          animation: dsp-spin 1s linear infinite;
        }

        @keyframes dsp-spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 1100px) {
          .dsp-fields {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .dsp-fields {
            grid-template-columns: 1fr;
          }

          .dsp-card {
            padding: 15px;
          }
        }
      `}</style>

      <div className="dsp-heading">
        <h1>Dynamic Search</h1>
        <p>
          Select a search, configure filters and explore your data.
        </p>
      </div>

      <section className="dsp-card">
        <h2>
          <Search size={18} />
          Select Search
        </h2>

        <select
          className="dsp-select"
          aria-label="Select search"
          value={searchId || ""}
          disabled={loading || executing}
          onChange={(e) =>
            navigate(
              e.target.value
                ? `/search/${e.target.value}`
                : "/search"
            )
          }
        >
          <option value="">Choose a search...</option>

          {searches.map((item) => (
            <option
              key={item.searchId}
              value={item.searchId}
            >
              {item.searchName}
            </option>
          ))}
        </select>

        {configuration?.description && (
          <p className="dsp-description">
            {configuration.description}
          </p>
        )}
      </section>

      {error && (
        <div className="dsp-error" role="alert">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="dsp-card dsp-state">
          <LoaderCircle className="dsp-spin" size={28} />
          Loading search configuration...
        </div>
      ) : configuration ? (
        <form
          className="dsp-card"
          onSubmit={handleSearch}
        >
          <h2>
            <SlidersHorizontal size={18} />
            Search Parameters
          </h2>

          <div className="dsp-fields">
            {parameters.map((parameter) => (
              <DynamicField
                key={parameter.parameterName}
                parameter={parameter}
                value={values[parameter.parameterName]}
                options={lookups[parameter.lookupId] || []}
                disabled={executing}
                onChange={(value) =>
                  changeValue(parameter.parameterName, value)
                }
              />
            ))}
          </div>

          {parameters.length === 0 && (
            <p className="dsp-description">
              This search does not require any parameters.
            </p>
          )}

          <div className="dsp-actions">
            <button
              type="button"
              className="dsp-button secondary"
              disabled={executing}
              onClick={handleReset}
            >
              <RotateCcw size={16} />
              Reset
            </button>

            <button
              type="submit"
              className="dsp-button"
              disabled={executing || unsupported}
            >
              {executing ? (
                <LoaderCircle
                  className="dsp-spin"
                  size={16}
                />
              ) : (
                <Search size={16} />
              )}

              {executing ? "Searching..." : "Search"}
            </button>
          </div>
        </form>
      ) : !error && (
        <div className="dsp-card dsp-state">
          <Search size={35} />
          Select an available search to get started.
        </div>
      )}

      {result && (
        <>
          <ExportButtons
            searchId={result.searchId}
            parameters={executedParameters}
            canExport={result.canExport}
          />

          <ResultsTable result={result} />
        </>
      )}

    </div>
  );
}
