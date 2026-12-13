import { useEffect, useState } from "react";

import {
  ShieldCheck,
  Users,
  UserRound,
  Save,
  Search,
  LoaderCircle
} from "lucide-react";

import {
  getRoles,
  getUsers,
  getPermissions,
  savePermission
} from "../../services/permissionService";

export default function Permissions() {
  const [mode, setMode] = useState("role");

  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);

  const [selectedId, setSelectedId] = useState("");
  const [permissions, setPermissions] = useState([]);

  const [filter, setFilter] = useState("");
  const [changed, setChanged] = useState([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOptions() {
      try {
        const [roleData, userData] = await Promise.all([
          getRoles(),
          getUsers()
        ]);

        if (!active) return;

        setRoles(roleData);
        setUsers(userData);

      } catch {
        if (active) {
          setError("Unable to load roles and users.");
        }
      }
    }

    loadOptions();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    setPermissions([]);
    setChanged([]);
    setMessage("");
    setError("");

    if (!selectedId) {
      setLoading(false);
      return;
    }

    async function loadPermissions() {
      setLoading(true);

      try {
        const data = await getPermissions(
          mode,
          selectedId
        );

        if (active) setPermissions(data);

      } catch {
        if (active) {
          setError("Unable to load permissions.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPermissions();

    return () => {
      active = false;
    };
  }, [mode, selectedId]);

  function confirmDiscard() {
    return changed.length === 0 ||
      window.confirm("Discard unsaved changes?");
  }

  function changeMode(value) {
    if (mode === value || !confirmDiscard()) return;

    setSelectedId("");
    setPermissions([]);
    setChanged([]);
    setMode(value);
  }

  function changeSelection(value) {
    if (!confirmDiscard()) return;

    setSelectedId(value);
  }

  function changePermission(searchId, field, value) {
    setPermissions((old) =>
      old.map((item) => {
        if (item.searchId !== searchId) return item;

        const updated = {
          ...item,
          [field]: value
        };

        if (!updated.canExecute) {
          updated.canExport = false;
        }

        if (mode === "user") {
          updated.hasOverride = true;
        }

        return updated;
      })
    );

    setChanged((old) =>
      old.includes(searchId)
        ? old
        : [...old, searchId]
    );

    setMessage("");
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    setMessage("");

    const completed = [];

    try {
      for (const item of permissions) {
        if (!changed.includes(item.searchId)) continue;

        await savePermission(
          mode,
          selectedId,
          item
        );

        completed.push(item.searchId);
      }

      setMessage("Permissions saved successfully.");

    } catch (err) {
      setError(
        completed.length > 0
          ? `${completed.length} changes saved. Some changes failed.`
          : err.response?.data?.message ||
            "Unable to save permissions."
      );
    } finally {
      setChanged((old) =>
        old.filter((id) => !completed.includes(id))
      );

      setSaving(false);
    }
  }

  const filtered = permissions.filter((item) =>
    item.searchName
      .toLowerCase()
      .includes(filter.toLowerCase())
  );

  return (
    <div className="pm-page">

      <style>{`
        .pm-page {
          display: flex;
          flex-direction: column;
          gap: 18px;
          color: #183153;
        }

        .pm-heading h1 {
          margin: 0 0 6px;
          font-size: 24px;
          color: #08275b;
        }

        .pm-heading p {
          margin: 0;
          font-size: 13px;
          color: #64748b;
        }

        .pm-card {
          background: white;
          border: 1px solid #e3eaf3;
          border-radius: 12px;
          padding: 20px;
        }

        .pm-tabs {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
          margin-bottom: 22px;
        }

        .pm-tab {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 11px 18px;
          border: 1px solid #d5dfeb;
          border-radius: 8px;
          background: white;
          color: #64748b;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .pm-tab.active {
          background: #083b82;
          color: white;
          border-color: #083b82;
        }

        .pm-label {
          display: block;
          margin-bottom: 8px;
          font-size: 13px;
          font-weight: 600;
        }

        .pm-select,
        .pm-input {
          width: 100%;
          max-width: 420px;
          min-height: 42px;
          padding: 10px 12px;
          border: 1px solid #d5dfeb;
          border-radius: 8px;
          background: white;
          color: #183153;
          font-size: 13px;
          outline: none;
        }

        .pm-note {
          font-size: 13px;
          color: #64748b;
          line-height: 1.6;
        }

        .pm-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          margin-bottom: 18px;
        }

        .pm-toolbar h2 {
          margin: 0;
          font-size: 17px;
          color: #083b82;
        }

        .pm-filter {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .pm-scroll {
          overflow-x: auto;
        }

        .pm-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
          text-align: left;
        }

        .pm-table th {
          padding: 14px;
          background: #edf4fc;
          color: #083b82;
          white-space: nowrap;
        }

        .pm-table td {
          padding: 15px 14px;
          border-bottom: 1px solid #edf1f6;
        }

        .pm-table tr:hover td {
          background: #f8faff;
        }

        .pm-center {
          text-align: center;
        }

        .pm-checkbox {
          width: 18px;
          height: 18px;
          accent-color: #083b82;
          cursor: pointer;
        }

        .pm-checkbox:disabled {
          cursor: not-allowed;
        }

        .pm-status {
          font-size: 11px;
          color: #64748b;
        }

        .pm-status.active {
          color: #16794b;
        }

        .pm-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          padding-top: 20px;
        }

        .pm-save {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 20px;
          border: none;
          border-radius: 8px;
          background: #083b82;
          color: white;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .pm-save:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .pm-error,
        .pm-success {
          padding: 14px;
          border-radius: 8px;
          font-size: 13px;
        }

        .pm-error {
          background: #fff1f1;
          color: #b42318;
        }

        .pm-success {
          background: #e8f7ee;
          color: #16794b;
        }

        .pm-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding: 40px;
          color: #64748b;
          text-align: center;
          font-size: 13px;
        }

        .pm-spin {
          animation: pm-spin 1s linear infinite;
        }

        @keyframes pm-spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 600px) {
          .pm-card {
            padding: 15px;
          }

          .pm-tab {
            flex: 1;
            justify-content: center;
            padding: 10px;
          }
        }
      
        /* Permissions search icon */
        .pm-filter {
          position: relative;
          width: 100%;
          max-width: 340px;
        }

        .pm-filter > svg {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #64748b;
          pointer-events: none;
          z-index: 1;
        }

        .pm-filter > .pm-input {
          width: 100%;
          padding-left: 42px !important;
          margin: 0;
          box-sizing: border-box;
        }

`}</style>

      <header className="pm-heading">
        <h1>Roles & Permissions</h1>

        <p>
          Manage access to dynamic searches and reports.
        </p>
      </header>

      <section className="pm-card">

        <div className="pm-tabs">
          <button
            className={`pm-tab ${mode === "role" ? "active" : ""}`}
            disabled={saving}
            onClick={() => changeMode("role")}
          >
            <Users size={17} />
            Role Permissions
          </button>

          <button
            className={`pm-tab ${mode === "user" ? "active" : ""}`}
            disabled={saving}
            onClick={() => changeMode("user")}
          >
            <UserRound size={17} />
            User Permissions
          </button>
        </div>

        <label className="pm-label" htmlFor="pm-selection">
          {mode === "role" ? "Select Role" : "Select User"}
        </label>

        <select
          id="pm-selection"
          className="pm-select"
          value={selectedId}
          disabled={saving}
          onChange={(e) =>
            changeSelection(e.target.value)
          }
        >
          <option value="">
            {mode === "role"
              ? "Choose a role..."
              : "Choose a user..."}
          </option>

          {mode === "role"
            ? roles.map((role) => (
                <option
                  key={role.roleId}
                  value={role.roleId}
                >
                  {role.roleName}
                </option>
              ))
            : users.map((user) => (
                <option
                  key={user.userId}
                  value={user.userId}
                >
                  {user.fullName} ({user.username})
                  {!user.isActive ? " — Inactive" : ""}
                </option>
              ))}
        </select>

        <p className="pm-note">
          {mode === "role"
            ? "Configure permissions for all users assigned to this role."
            : "Individual permissions override inherited role permissions."}
        </p>

      </section>

      {error && (
        <div className="pm-error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="pm-success" role="status">
          {message}
        </div>
      )}

      {loading ? (
        <section className="pm-card pm-empty">
          <LoaderCircle size={28} className="pm-spin" />
          Loading permissions...
        </section>

      ) : selectedId ? (
        <section className="pm-card">

          <div className="pm-toolbar">
            <h2>Search Permissions</h2>

            <div className="pm-filter">
              <Search size={17} />

              <input
                className="pm-input"
                placeholder="Find a search..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </div>
          </div>

          <div className="pm-scroll">
            <table className="pm-table">

              <thead>
                <tr>
                  <th>Search Name</th>
                  <th>Status</th>

                  {mode === "user" && <th>Access Source</th>}

                  <th className="pm-center">Execute</th>
                  <th className="pm-center">Export</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map((item) => (
                  <tr key={item.searchId}>

                    <td>{item.searchName}</td>

                    <td>
                      <span className={
                        `pm-status ${item.isActive ? "active" : ""}`
                      }>
                        {item.isActive ? "Published" : "Inactive"}
                      </span>
                    </td>

                    {mode === "user" && (
                      <td>
                        {item.hasOverride
                          ? "User Override"
                          : "Inherited from Role"}

                        {!item.hasOverride && (
                          <button
                            type="button"
                            disabled={saving}
                            className="pm-tab"
                            onClick={() =>
                              changePermission(
                                item.searchId,
                                "canExecute",
                                false
                              )
                            }
                          >
                            Set Override
                          </button>
                        )}
                      </td>
                    )}

                    <td className="pm-center">
                      <input
                        type="checkbox"
                        className="pm-checkbox"
                        aria-label={`Execute ${item.searchName}`}
                        checked={item.canExecute}
                        disabled={
                          saving ||
                          (mode === "user" && !item.hasOverride)
                        }
                        onChange={(e) =>
                          changePermission(
                            item.searchId,
                            "canExecute",
                            e.target.checked
                          )
                        }
                      />
                    </td>

                    <td className="pm-center">
                      <input
                        type="checkbox"
                        className="pm-checkbox"
                        aria-label={`Export ${item.searchName}`}
                        checked={item.canExport}
                        disabled={
                          saving ||
                          !item.canExecute ||
                          (mode === "user" && !item.hasOverride)
                        }
                        onChange={(e) =>
                          changePermission(
                            item.searchId,
                            "canExport",
                            e.target.checked
                          )
                        }
                      />
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filtered.length === 0 && (
            <p className="pm-note">No searches found.</p>
          )}

          <div className="pm-footer">
            <span className="pm-note">
              {changed.length} unsaved changes
            </span>

            <button
              className="pm-save"
              disabled={saving || changed.length === 0}
              onClick={handleSave}
            >
              {saving
                ? <LoaderCircle size={17} className="pm-spin" />
                : <Save size={17} />}

              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>

        </section>

      ) : (
        <section className="pm-card pm-empty">
          <ShieldCheck size={38} />

          Select a role or user to manage permissions.
        </section>
      )}
    </div>
  );
}
