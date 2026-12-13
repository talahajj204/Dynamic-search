import { useEffect, useState } from "react";

import {
  Plus, Search, Pencil, X, Database,
  Download, Save, Play, Upload,
  Ban, LoaderCircle
} from "lucide-react";

import {
  getAdminSearches,
  getAdminSearch,
  getProcedures,
  importParameters,
  createSearch,
  updateSearch,
  testSearch,
  publishSearch,
  deactivateSearch
} from "../../services/adminService";

import { getSearches } from "../../services/searchService";
import DynamicField from "../../components/DynamicField";
import ResultsTable from "../../components/ResultsTable";
import { validateParameters } from "../../utils/parameterValidation";

const emptySearch = {
  searchName: "",
  description: "",
  procedureName: "",
  categoryId: "",
  displayOrder: 1,
  isActive: false
};

function normalize(item) {
  return Object.fromEntries(
    Object.entries(item || {}).map(([key, value]) => [
      key.charAt(0).toLowerCase() + key.slice(1),
      value
    ])
  );
}

export default function SearchManagement() {
  const [searches, setSearches] = useState([]);
  const [procedures, setProcedures] = useState([]);
  const [categories, setCategories] = useState([]);

  const [filter, setFilter] = useState("");
  const [editor, setEditor] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState(emptySearch);
  const [parameters, setParameters] = useState([]);
  const [columns, setColumns] = useState([]);

  const [testValues, setTestValues] = useState({});
  const [result, setResult] = useState(null);
  const [tested, setTested] = useState(false);
  const [dirty, setDirty] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function showError(err) {
    setError(
      err.response?.data?.message ||
      err.message ||
      "Operation failed."
    );
  }

  async function loadData() {
    setBusy(true);
    setError("");

    try {
      const [list, approved, available] = await Promise.all([
        getAdminSearches(),
        getProcedures(),
        getSearches()
      ]);

      setSearches(list.map(normalize));

      setProcedures(
        approved.map((item) =>
          typeof item === "string"
            ? item
            : normalize(item).procedureName
        ).filter(Boolean)
      );

      const categoryMap = new Map();

      for (const item of available) {
        categoryMap.set(item.categoryId, {
          id: item.categoryId,
          name: item.categoryName
        });
      }

      setCategories([...categoryMap.values()]);

    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function markDirty() {
    setDirty(true);
    setTested(false);
    setResult(null);
  }

  function openNew() {
    setEditingId(null);
    setForm({ ...emptySearch });
    setParameters([]);
    setColumns([]);
    setTestValues({});
    setResult(null);
    setTested(false);
    setDirty(true);
    setError("");
    setMessage("");
    setEditor(true);
  }

  async function openEdit(id) {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const data = await getAdminSearch(id);

      setEditingId(id);
      setForm(normalize(data.search));
      setParameters(data.parameters.map(normalize));
      setColumns((data.resultColumns || []).map(normalize));

      setTestValues({});
      setResult(null);
      setTested(false);
      setDirty(false);
      setEditor(true);

    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  }

  function changeForm(name, value) {
    setForm((old) => ({ ...old, [name]: value }));

    if (name === "procedureName") {
      setParameters([]);
      setColumns([]);
      setTestValues({});
    }

    markDirty();
  }

  function changeParameter(index, name, value) {
    setParameters((old) =>
      old.map((item, i) =>
        i === index ? { ...item, [name]: value } : item
      )
    );

    markDirty();
  }

  async function handleImport() {
    if (!form.procedureName) {
      setError("Select a stored procedure first.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const data = await importParameters(form.procedureName);

      setParameters(data.map(normalize));
      setColumns([]);
      setTestValues({});
      markDirty();

      setMessage("Parameters imported successfully.");

    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        search: {
          ...form,
          categoryId: Number(form.categoryId),
          displayOrder: Number(form.displayOrder),
          isActive: false
        },
        parameters,
        resultColumns: columns
      };

      if (editingId) {
        await updateSearch(editingId, payload);
      } else {
        const response = await createSearch(payload);

        const id = typeof response === "number"
          ? response
          : response.searchId ?? response.SearchId;

        if (id) setEditingId(id);
      }

      setDirty(false);
      setTested(false);
      setResult(null);
      setEditor(false);

      await loadData();

      setMessage("Search saved as draft. Open it to test.");

    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  }

  async function handleTest() {
    setBusy(true);
    setError("");
    setMessage("");
    setTested(false);
    setResult(null);

    try {
      const values = validateParameters(
        parameters,
        testValues
      );

      const data = await testSearch(editingId, values);

      setResult(data);
      setTested(true);
      setMessage("Search test completed successfully.");

    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  }

  async function handlePublish() {
    setBusy(true);
    setError("");

    try {
      const values = validateParameters(
        parameters,
        testValues
      );

      await publishSearch(editingId, values);

      setEditor(false);
      await loadData();

      setMessage("Search published successfully.");

    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  }

  async function handleDeactivate(id) {
    if (!window.confirm("Deactivate this search?")) return;

    setBusy(true);
    setError("");

    try {
      await deactivateSearch(id);
      await loadData();
      setMessage("Search deactivated.");

    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  }

  const filtered = searches.filter((item) =>
    `${item.searchName} ${item.procedureName}`
      .toLowerCase()
      .includes(filter.toLowerCase())
  );

  return (
    <div className="sm-page">

      <style>{`
        .sm-page {
          display: flex;
          flex-direction: column;
          gap: 18px;
          color: #183153;
        }

        .sm-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
        }

        .sm-heading h1 {
          font-size: 24px;
          color: #08275b;
          margin: 0 0 6px;
        }

        .sm-heading p {
          color: #64748b;
          font-size: 13px;
          margin: 0;
        }

        .sm-card {
          background: white;
          border: 1px solid #e3eaf3;
          border-radius: 12px;
          padding: 20px;
        }

        .sm-card h2 {
          margin: 0 0 18px;
          color: #083b82;
          font-size: 17px;
        }

        .sm-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 10px 15px;
          border: 1px solid #083b82;
          background: #083b82;
          color: white;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .sm-button.secondary {
          background: white;
          color: #083b82;
          border-color: #d5dfeb;
        }

        .sm-button.green {
          background: #16794b;
          border-color: #16794b;
        }

        .sm-button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .sm-input,
        .sm-select {
          width: 100%;
          min-height: 40px;
          border: 1px solid #d5dfeb;
          border-radius: 8px;
          background: white;
          padding: 9px 12px;
          font-size: 13px;
          color: #183153;
          outline: none;
        }

        .sm-input:focus,
        .sm-select:focus {
          border-color: #1676d2;
        }

        .sm-filter {
          display: flex;
          align-items: center;
          gap: 8px;
          max-width: 350px;
          margin-bottom: 20px;
        }

        .sm-scroll {
          overflow-x: auto;
        }

        .sm-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 13px;
        }

        .sm-table th {
          padding: 13px;
          background: #edf4fc;
          color: #083b82;
          white-space: nowrap;
        }

        .sm-table td {
          padding: 13px;
          border-bottom: 1px solid #edf1f6;
        }

        .sm-status {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          background: #f1f5f9;
          color: #64748b;
        }

        .sm-status.active {
          background: #e5f6ec;
          color: #16794b;
        }

        .sm-actions {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          align-items: center;
        }

        .sm-icon-button {
          border: 1px solid #d5dfeb;
          background: white;
          color: #083b82;
          border-radius: 7px;
          padding: 8px;
          display: inline-flex;
          cursor: pointer;
        }

        .sm-icon-button.danger {
          color: #b42318;
        }

        .sm-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 17px;
        }

        .sm-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
          font-size: 13px;
          font-weight: 600;
        }

        .sm-full {
          grid-column: 1 / -1;
        }

        .sm-section {
          border-top: 1px solid #e3eaf3;
          padding-top: 20px;
          margin-top: 20px;
        }

        .sm-parameter {
          background: #f7faff;
          border: 1px solid #e3eaf3;
          border-radius: 9px;
          padding: 15px;
          margin-bottom: 12px;
        }

        .sm-parameter h3 {
          font-size: 14px;
          color: #083b82;
          margin: 0 0 15px;
        }

        .sm-footer {
          display: flex;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 10px;
          border-top: 1px solid #e3eaf3;
          padding-top: 20px;
          margin-top: 20px;
        }

        .sm-alert {
          padding: 13px 16px;
          border-radius: 8px;
          font-size: 13px;
          background: #fff1f1;
          color: #b42318;
        }

        .sm-message {
          padding: 13px 16px;
          border-radius: 8px;
          font-size: 13px;
          background: #eaf5ff;
          color: #083b82;
        }

        .sm-note {
          color: #64748b;
          font-size: 13px;
          line-height: 1.6;
        }

        .sm-spin {
          animation: sm-spin 1s linear infinite;
        }

        @keyframes sm-spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 650px) {
          .sm-grid {
            grid-template-columns: 1fr;
          }

          .sm-card {
            padding: 14px;
          }
        }
      
        /* Search input icon */
        .sm-filter {
          position: relative;
          width: 100%;
          max-width: 340px;
        }

        .sm-filter > svg {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #64748b;
          pointer-events: none;
          z-index: 1;
        }

        .sm-filter > .sm-input {
          width: 100%;
          padding-left: 42px;
          margin: 0;
          box-sizing: border-box;
        }

`}</style>

      <header className="sm-heading">
        <div>
          <h1>Search Management</h1>
          <p>
            Register and manage dynamic searches.
          </p>
        </div>

        {!editor && (
          <button
            className="sm-button"
            disabled={busy}
            onClick={openNew}
          >
            <Plus size={17} />
            New Search
          </button>
        )}
      </header>

      {error && (
        <div className="sm-alert" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="sm-message">
          {message}
        </div>
      )}

      {busy && (
        <div className="sm-actions">
          <LoaderCircle size={18} className="sm-spin" />
          <span className="sm-note">Processing...</span>
        </div>
      )}

      {!editor ? (
        <section className="sm-card">
          <div className="sm-filter">
            <Search size={18} />

            <input
              className="sm-input"
              placeholder="Find a search..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>

          <div className="sm-scroll">
            <table className="sm-table">
              <thead>
                <tr>
                  <th>Search Name</th>
                  <th>Stored Procedure</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr key={item.searchId}>
                    <td>{item.searchName}</td>
                    <td>{item.procedureName}</td>

                    <td>
                      <span className={
                        `sm-status ${item.isActive ? "active" : ""}`
                      }>
                        {item.isActive ? "Published" : "Inactive / Draft"}
                      </span>
                    </td>

                    <td>
                      <div className="sm-actions">
                        <button
                          className="sm-icon-button"
                          title="Edit search"
                          disabled={busy}
                          onClick={() => openEdit(item.searchId)}
                        >
                          <Pencil size={15} />
                        </button>

                        {item.isActive && (
                          <button
                            className="sm-icon-button danger"
                            title="Deactivate search"
                            disabled={busy}
                            onClick={() =>
                              handleDeactivate(item.searchId)
                            }
                          >
                            <Ban size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!busy && filtered.length === 0 && (
            <p className="sm-note">No searches found.</p>
          )}
        </section>

      ) : (
        <>
          <form className="sm-card" onSubmit={handleSave}>

            <div className="sm-heading">
              <h2>
                {editingId ? "Edit Search" : "Register New Search"}
              </h2>

              <button
                type="button"
                className="sm-icon-button"
                disabled={busy}
                onClick={() => setEditor(false)}
              >
                <X size={18} />
              </button>
            </div>

            <fieldset disabled={busy} style={{
              border: 0, padding: 0, margin: 0
            }}>
              <div className="sm-grid">

                <label className="sm-field">
                  Search Name

                  <input
                    className="sm-input"
                    required
                    value={form.searchName}
                    onChange={(e) =>
                      changeForm("searchName", e.target.value)
                    }
                  />
                </label>

                <label className="sm-field">
                  Category

                  <input
                    className="sm-input"
                    type="number"
                    min="1"
                    required
                    list="sm-categories"
                    value={form.categoryId}
                    onChange={(e) =>
                      changeForm("categoryId", e.target.value)
                    }
                  />

                  <datalist id="sm-categories">
                    {categories.map((item) => (
                      <option
                        key={item.id}
                        value={item.id}
                        label={item.name}
                      />
                    ))}
                  </datalist>
                </label>

                <label className="sm-field sm-full">
                  Description

                  <textarea
                    className="sm-input"
                    rows={3}
                    value={form.description || ""}
                    onChange={(e) =>
                      changeForm("description", e.target.value)
                    }
                  />
                </label>

                <label className="sm-field">
                  Stored Procedure

                  <select
                    className="sm-select"
                    required
                    value={form.procedureName}
                    onChange={(e) =>
                      changeForm("procedureName", e.target.value)
                    }
                  >
                    <option value="">Select procedure</option>

                    {procedures.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="sm-field">
                  Display Order

                  <input
                    className="sm-input"
                    type="number"
                    min="0"
                    required
                    value={form.displayOrder}
                    onChange={(e) =>
                      changeForm("displayOrder", e.target.value)
                    }
                  />
                </label>
              </div>

              <section className="sm-section">
                <div className="sm-heading">
                  <h2>Procedure Parameters</h2>

                  <button
                    type="button"
                    className="sm-button secondary"
                    disabled={!form.procedureName}
                    onClick={handleImport}
                  >
                    <Download size={16} />
                    Import Parameters
                  </button>
                </div>

                {parameters.length === 0 && (
                  <p className="sm-note">
                    Import the parameters from the selected procedure.
                  </p>
                )}

                {parameters.map((parameter, index) => (
                  <div
                    className="sm-parameter"
                    key={parameter.parameterName}
                  >
                    <h3>
                      {parameter.parameterName}
                      {" · "}
                      {parameter.dataType}
                    </h3>

                    <div className="sm-grid">
                      <label className="sm-field">
                        Display Label

                        <input
                          className="sm-input"
                          required
                          value={parameter.displayLabel || ""}
                          onChange={(e) =>
                            changeParameter(
                              index, "displayLabel", e.target.value
                            )
                          }
                        />
                      </label>

                      <label className="sm-field">
                        Input Type

                        <select
                          className="sm-select"
                          value={parameter.inputType}
                          onChange={(e) =>
                            changeParameter(
                              index, "inputType", e.target.value
                            )
                          }
                        >
                          {[
                            "textbox", "number", "datepicker",
                            "dropdown", "checkbox", "radio",
                            "multiselect"
                          ].map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="sm-field">
                        Placeholder

                        <input
                          className="sm-input"
                          value={parameter.placeholder || ""}
                          onChange={(e) =>
                            changeParameter(
                              index, "placeholder", e.target.value
                            )
                          }
                        />
                      </label>

                      <label className="sm-field">
                        Default Value

                        <input
                          className="sm-input"
                          value={parameter.defaultValue ?? ""}
                          onChange={(e) =>
                            changeParameter(
                              index,
                              "defaultValue",
                              e.target.value || null
                            )
                          }
                        />
                      </label>

                      <label className="sm-field">
                        Validation Rules (JSON)

                        <input
                          className="sm-input"
                          placeholder='{"min":0}'
                          value={parameter.validationRules || ""}
                          onChange={(e) =>
                            changeParameter(
                              index,
                              "validationRules",
                              e.target.value || null
                            )
                          }
                        />
                      </label>

                      <label className="sm-field">
                        Lookup ID

                        <input
                          className="sm-input"
                          type="number"
                          min="1"
                          value={parameter.lookupId ?? ""}
                          onChange={(e) =>
                            changeParameter(
                              index,
                              "lookupId",
                              e.target.value
                                ? Number(e.target.value)
                                : null
                            )
                          }
                        />
                      </label>

                      <label className="sm-actions">
                        <input
                          type="checkbox"
                          checked={parameter.isRequired}
                          onChange={(e) =>
                            changeParameter(
                              index,
                              "isRequired",
                              e.target.checked
                            )
                          }
                        />
                        Required
                      </label>
                    </div>
                  </div>
                ))}
              </section>

              <div className="sm-footer">
                <button
                  type="button"
                  className="sm-button secondary"
                  onClick={() => setEditor(false)}
                >
                  Cancel
                </button>

                <button className="sm-button" type="submit">
                  <Save size={16} />
                  Save as Draft
                </button>
              </div>
            </fieldset>
          </form>

          {editingId && !dirty && !form.isActive && (
            <section className="sm-card">
              <h2>Test & Publish</h2>

              <div className="sm-grid">
                {parameters.map((parameter) => (
                  <DynamicField
                    key={parameter.parameterName}
                    parameter={parameter.lookupId
                      ? { ...parameter, inputType: "textbox" }
                      : parameter}
                    value={testValues[parameter.parameterName]}
                    disabled={busy}
                    onChange={(value) => {
                      setTestValues((old) => ({
                        ...old,
                        [parameter.parameterName]: value
                      }));

                      setTested(false);
                      setResult(null);
                    }}
                  />
                ))}
              </div>

              <p className="sm-note">
                For lookup parameters, enter the stored lookup value.
                Multiselect lookup testing is not yet supported here.
              </p>

              <div className="sm-footer">
                <button
                  className="sm-button secondary"
                  disabled={busy}
                  onClick={handleTest}
                >
                  <Play size={16} />
                  Test Search
                </button>

                <button
                  className="sm-button green"
                  disabled={busy || !tested}
                  onClick={handlePublish}
                >
                  <Upload size={16} />
                  Publish Search
                </button>
              </div>
            </section>
          )}

          {result && <ResultsTable result={result} />}
        </>
      )}
    </div>
  );
}
