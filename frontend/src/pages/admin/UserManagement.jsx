import { useEffect, useState } from "react";
import {
  Users, UserPlus, UserCheck, UserX,
  Search, Pencil, KeyRound, X,
  Save, RefreshCw, LoaderCircle,
  Eye, EyeOff, ShieldCheck, Power
} from "lucide-react";

import {
  getUsers, getRoles, createUser,
  updateUser, updateUserStatus,
  resetUserPassword
} from "../../services/userService";

const emptyForm = {
  fullName: "",
  username: "",
  email: "",
  password: "",
  roleId: "",
  isActive: true
};

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [filter, setFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [showPassword, setShowPassword] = useState(false);

  const currentUser = JSON.parse(
    sessionStorage.getItem("user") || "{}"
  );

  function normalize(item) {
    return Object.fromEntries(
      Object.entries(item).map(([key, value]) => [
        key.charAt(0).toLowerCase() + key.slice(1),
        value
      ])
    );
  }

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [userData, roleData] = await Promise.all([
        getUsers(),
        getRoles()
      ]);

      setUsers(userData.map(normalize));
      setRoles(roleData.map(normalize));
    } catch {
      setError("Unable to load users.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function changeField(key, value) {
    setForm(previous => ({
      ...previous,
      [key]: value
    }));
  }

  function openCreate() {
    setSelected(null);
    setForm({ ...emptyForm });
    setShowPassword(false);
    setError("");
    setMessage("");
    setModal("create");
  }

  function openEdit(user) {
    setSelected(user);
    setForm({
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      roleId: user.roleId ?? "",
      isActive: user.isActive,
      password: ""
    });
    setError("");
    setMessage("");
    setModal("edit");
  }

  function openPassword(user) {
    setSelected(user);
    setForm({ ...emptyForm });
    setShowPassword(false);
    setError("");
    setMessage("");
    setModal("password");
  }

  function closeModal() {
    if (busy) return;
    setModal(null);
    setSelected(null);
    setForm({ ...emptyForm });
    setError("");
  }

  function getError(err) {
    return err.response?.data?.message ||
      Object.values(
        err.response?.data?.errors || {}
      ).flat().join(" ") ||
      "Unable to complete the operation.";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      let response;

      const data = {
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        roleId: Number(form.roleId)
      };

      if (modal === "create") {
        response = await createUser({
          ...data,
          password: form.password,
          isActive: form.isActive
        });
      } else if (modal === "edit") {
        response = await updateUser(
          selected.userId, data
        );
      } else {
        response = await resetUserPassword(
          selected.userId, form.password
        );
      }

      setModal(null);
      setSelected(null);
      setForm({ ...emptyForm });
      setMessage(response.message || "Changes saved.");
      await loadData();

    } catch (err) {
      setError(getError(err));
    } finally {
      setBusy(false);
    }
  }

  async function toggleStatus(user) {
    const action = user.isActive
      ? "deactivate" : "activate";

    if (!window.confirm(
      `Are you sure you want to ${action} ${user.username}?`
    )) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const response = await updateUserStatus(
        user.userId, !user.isActive
      );

      setMessage(response.message);
      await loadData();

    } catch (err) {
      setError(getError(err));
    } finally {
      setBusy(false);
    }
  }

  const filteredUsers = users.filter(user => {
    const text = [
      user.fullName, user.username,
      user.email, user.roleName
    ].join(" ").toLowerCase();

    const matchesText = text.includes(
      filter.toLowerCase().trim()
    );

    const matchesRole = !roleFilter ||
      user.roleName?.split(", ").includes(roleFilter);

    return matchesText && matchesRole;
  });

  const stats = [
    {
      label: "Total Users",
      value: users.length,
      Icon: Users,
      color: "#1676d2",
      bg: "#e8f2ff"
    },
    {
      label: "Active Users",
      value: users.filter(u => u.isActive).length,
      Icon: UserCheck,
      color: "#16845b",
      bg: "#e5f7ef"
    },
    {
      label: "Inactive Users",
      value: users.filter(u => !u.isActive).length,
      Icon: UserX,
      color: "#b42318",
      bg: "#fff0f0"
    }
  ];

  return (
    <div className="um-page">

      <style>{`
        .um-page {
          display: flex;
          flex-direction: column;
          gap: 18px;
          color: #183153;
        }

        .um-heading,
        .um-toolbar,
        .um-modal-heading,
        .um-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
        }

        .um-heading h1 {
          margin: 0 0 6px;
          font-size: 25px;
          color: #08275b;
        }

        .um-heading p {
          margin: 0;
          color: #64748b;
          font-size: 13px;
        }

        .um-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 15px;
          border: 1px solid #dce3ec;
          border-radius: 8px;
          background: white;
          color: #083b82;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
        }

        .um-primary {
          background: #083b82;
          color: white;
          border-color: #083b82;
        }

        .um-primary:hover {
          background: #1676d2;
        }

        .um-button:disabled,
        .um-icon-button:disabled {
          opacity: .45;
          cursor: not-allowed;
        }

        .um-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
        }

        .um-stat {
          display: flex;
          align-items: center;
          gap: 14px;
          background: white;
          padding: 18px;
          border: 1px solid #e3eaf3;
          border-radius: 12px;
        }

        .um-stat-icon {
          display: grid;
          place-items: center;
          width: 44px;
          height: 44px;
          border-radius: 10px;
          flex-shrink: 0;
        }

        .um-stat h2 {
          margin: 0 0 5px;
          color: #08275b;
          font-size: 23px;
        }

        .um-stat p {
          margin: 0;
          font-size: 12px;
          color: #64748b;
        }

        .um-card {
          background: white;
          border: 1px solid #e3eaf3;
          border-radius: 12px;
          overflow: hidden;
        }

        .um-toolbar {
          padding: 20px;
          flex-wrap: wrap;
        }

        .um-toolbar h2 {
          margin: 0;
          color: #083b82;
          font-size: 17px;
        }

        .um-filters {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        .um-search,
        .um-password {
          position: relative;
        }

        .um-search > svg {
          position: absolute;
          top: 50%;
          left: 13px;
          transform: translateY(-50%);
          color: #64748b;
          pointer-events: none;
        }

        .um-input {
          width: 100%;
          min-height: 42px;
          border: 1px solid #d5dee9;
          border-radius: 8px;
          padding: 11px 13px;
          background: white;
          color: #183153;
          font-size: 13px;
        }

        .um-search .um-input {
          padding-left: 40px;
          width: 250px;
        }

        .um-role-filter {
          width: 155px;
        }

        .um-scroll {
          overflow-x: auto;
        }

        .um-table {
          width: 100%;
          min-width: 780px;
          border-collapse: collapse;
          font-size: 13px;
        }

        .um-table th {
          padding: 15px;
          text-align: left;
          background: #eaf3fc;
          color: #083b82;
          white-space: nowrap;
        }

        .um-table td {
          padding: 15px;
          border-bottom: 1px solid #edf0f5;
          vertical-align: middle;
        }

        .um-table tbody tr:hover {
          background: #f8faff;
        }

        .um-user {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .um-avatar {
          display: grid;
          place-items: center;
          width: 36px;
          height: 36px;
          background: #e8f2ff;
          color: #1676d2;
          border-radius: 50%;
          font-weight: 600;
          flex-shrink: 0;
        }

        .um-name {
          font-weight: 600;
        }

        .um-username {
          color: #64748b;
          font-size: 12px;
          margin-top: 4px;
        }

        .um-role {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: #f0eaff;
          color: #7354c7;
          padding: 6px 9px;
          border-radius: 6px;
          font-size: 12px;
        }

        .um-status {
          display: inline-block;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }

        .um-active {
          color: #16845b;
          background: #e5f7ef;
        }

        .um-inactive {
          color: #b42318;
          background: #fff0f0;
        }

        .um-actions {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
        }

        .um-table th:last-child {
          text-align: center;
        }

        .um-icon-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border: none;
          border-radius: 7px;
          color: #083b82;
          background: #eaf3fc;
          cursor: pointer;
        }

        .um-icon-button:hover {
          background: #d7e9fc;
        }

        .um-danger {
          background: #fff0f0;
          color: #b42318;
        }

        .um-green {
          background: #e5f7ef;
          color: #16845b;
        }

        .um-footer {
          padding: 16px 20px;
          color: #64748b;
          font-size: 12px;
        }

        .um-state {
          padding: 45px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          color: #64748b;
        }

        .um-error,
        .um-success {
          padding: 13px;
          border-radius: 8px;
          font-size: 13px;
        }

        .um-error {
          background: #fff0f0;
          color: #b42318;
        }

        .um-success {
          background: #e5f7ef;
          color: #16845b;
        }

        .um-overlay {
          position: fixed;
          inset: 0;
          background: #08275b66;
          z-index: 300;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
        }

        .um-modal {
          width: 100%;
          max-width: 560px;
          max-height: 90dvh;
          overflow-y: auto;
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 15px 50px #08275b33;
        }

        .um-modal-heading {
          margin-bottom: 22px;
        }

        .um-modal-heading h2 {
          margin: 0;
          color: #083b82;
          font-size: 20px;
        }

        .um-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .um-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .um-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .um-field label {
          font-size: 13px;
          font-weight: 600;
        }

        .um-full {
          grid-column: 1 / -1;
        }

        .um-password input {
          padding-right: 44px;
        }

        .um-password button {
          position: absolute;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          color: #64748b;
          cursor: pointer;
        }

        .um-check {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 13px;
        }

        .um-check input {
          accent-color: #1676d2;
          width: 17px;
          height: 17px;
        }

        .um-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          border-top: 1px solid #e3eaf3;
          padding-top: 18px;
        }

        .um-note {
          color: #64748b;
          font-size: 12px;
          margin: 0;
        }

        .um-spin {
          animation: um-spin 1s linear infinite;
        }

        @keyframes um-spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 700px) {
          .um-stats {
            grid-template-columns: 1fr;
          }

          .um-heading {
            flex-wrap: wrap;
          }

          .um-filters,
          .um-search,
          .um-search .um-input,
          .um-role-filter {
            width: 100%;
          }

          .um-form-grid {
            grid-template-columns: 1fr;
          }

          .um-modal {
            padding: 18px;
          }
        }
      `}</style>

      <div className="um-heading">
        <div>
          <h1>User Management</h1>
          <p>Create and manage system users.</p>
        </div>

        <button
          className="um-button um-primary"
          onClick={openCreate}
          disabled={busy}
        >
          <UserPlus size={18} />
          Add User
        </button>
      </div>

      <section className="um-stats">
        {stats.map(({ label, value, Icon, color, bg }) => (
          <article className="um-stat" key={label}>
            <div
              className="um-stat-icon"
              style={{ color, background: bg }}
            >
              <Icon size={23} />
            </div>
            <div>
              <h2>{loading ? "—" : value}</h2>
              <p>{label}</p>
            </div>
          </article>
        ))}
      </section>

      {error && !modal && (
        <div className="um-error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="um-success" role="status">
          {message}
        </div>
      )}

      <section className="um-card">

        <div className="um-toolbar">
          <h2>System Users</h2>

          <div className="um-filters">
            <div className="um-search">
              <Search size={17} />
              <input
                className="um-input"
                placeholder="Find a user..."
                aria-label="Find a user"
                value={filter}
                onChange={e => setFilter(e.target.value)}
              />
            </div>

            <select
              className="um-input um-role-filter"
              aria-label="Filter by role"
              value={roleFilter}
              onChange={e => setRoleFilter(e.target.value)}
            >
              <option value="">All Roles</option>
              {roles.map(role => (
                <option
                  key={role.roleId}
                  value={role.roleName}
                >
                  {role.roleName}
                </option>
              ))}
            </select>

            <button
              className="um-icon-button"
              title="Refresh"
              aria-label="Refresh users"
              onClick={loadData}
              disabled={loading || busy}
            >
              <RefreshCw size={17} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="um-state">
            <LoaderCircle
              className="um-spin"
              size={23}
            />
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="um-state">
            No users found.
          </div>
        ) : (
          <div className="um-scroll">
            <table className="um-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map(user => (
                  <tr key={user.userId}>

                    <td>
                      <div className="um-user">
                        <div className="um-avatar">
                          {user.fullName?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="um-name">
                            {user.fullName}
                          </div>
                          <div className="um-username">
                            @{user.username}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>{user.email}</td>

                    <td>
                      <span className="um-role">
                        <ShieldCheck size={14} />
                        {user.roleName || "No Role"}
                      </span>
                    </td>

                    <td>
                      <span className={
                        "um-status " +
                        (user.isActive
                          ? "um-active"
                          : "um-inactive")
                      }>
                        {user.isActive
                          ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="um-actions">
                        <button
                          className="um-icon-button"
                          title="Edit User"
                          aria-label="Edit User"
                          onClick={() => openEdit(user)}
                          disabled={busy}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="um-icon-button"
                          title="Reset Password"
                          aria-label="Reset Password"
                          onClick={() => openPassword(user)}
                          disabled={busy}
                        >
                          <KeyRound size={17} />
                        </button>

                        <button
                          className={
                            "um-icon-button " +
                            (user.isActive
                              ? "um-danger"
                              : "um-green")
                          }
                          title={user.isActive
                            ? "Deactivate Account"
                            : "Activate Account"}
                          aria-label={user.isActive
                            ? "Deactivate Account"
                            : "Activate Account"}
                          onClick={() => toggleStatus(user)}
                          disabled={
                            busy ||
                            Number(user.userId) ===
                            Number(currentUser.userId)
                          }
                        >
                          <Power size={17} />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="um-footer">
          Showing {filteredUsers.length} of {users.length} users
        </div>

      </section>

      {modal && (
        <div className="um-overlay">
          <section
            className="um-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="um-modal-title"
          >

            <div className="um-modal-heading">
              <h2 id="um-modal-title">
                {modal === "create"
                  ? "Create New User"
                  : modal === "edit"
                    ? "Edit User"
                    : "Reset Password"}
              </h2>

              <button
                className="um-icon-button"
                onClick={closeModal}
                aria-label="Close"
                disabled={busy}
              >
                <X size={20} />
              </button>
            </div>

            <form
              className="um-form"
              onSubmit={handleSubmit}
            >

              {error && (
                <div className="um-error" role="alert">
                  {error}
                </div>
              )}

              {modal !== "password" && (
                <div className="um-form-grid">

                  <div className="um-field um-full">
                    <label htmlFor="um-name">
                      Full Name
                    </label>
                    <input
                      id="um-name"
                      className="um-input"
                      placeholder="Enter full name"
                      value={form.fullName}
                      onChange={e =>
                        changeField("fullName", e.target.value)
                      }
                      required
                      minLength={2}
                      maxLength={100}
                    />
                  </div>

                  <div className="um-field">
                    <label htmlFor="um-username">
                      Username
                    </label>
                    <input
                      id="um-username"
                      className="um-input"
                      placeholder="Enter username"
                      value={form.username}
                      onChange={e =>
                        changeField("username", e.target.value)
                      }
                      required
                      minLength={3}
                      maxLength={100}
                      pattern="[a-zA-Z0-9_.\-]+"
                    />
                  </div>

                  <div className="um-field">
                    <label htmlFor="um-role">
                      Role
                    </label>
                    <select
                      id="um-role"
                      className="um-input"
                      value={form.roleId}
                      onChange={e =>
                        changeField("roleId", e.target.value)
                      }
                      required
                    >
                      <option value="">Select role</option>

                      {roles.map(role => (
                        <option
                          key={role.roleId}
                          value={role.roleId}
                          disabled={
                            modal === "edit" &&
                            Number(selected?.userId) ===
                            Number(currentUser.userId) &&
                            role.roleName !== "Admin"
                          }
                        >
                          {role.roleName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="um-field um-full">
                    <label htmlFor="um-email">
                      Email Address
                    </label>
                    <input
                      id="um-email"
                      type="email"
                      className="um-input"
                      placeholder="Enter email address"
                      value={form.email}
                      onChange={e =>
                        changeField("email", e.target.value)
                      }
                      required
                      maxLength={150}
                    />
                  </div>

                </div>
              )}

              {modal !== "edit" && (
                <div className="um-field">

                  {modal === "password" && (
                    <p className="um-note">
                      Set a new password for {selected?.username}.
                    </p>
                  )}

                  <label htmlFor="um-password">
                    {modal === "password"
                      ? "New Password" : "Password"}
                  </label>

                  <div className="um-password">
                    <input
                      id="um-password"
                      className="um-input"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password"
                      autoComplete="new-password"
                      value={form.password}
                      onChange={e =>
                        changeField("password", e.target.value)
                      }
                      required
                      minLength={12}
                      maxLength={128}
                    />

                    <button
                      type="button"
                      aria-label="Toggle password visibility"
                      onClick={() =>
                        setShowPassword(!showPassword)
                      }
                    >
                      {showPassword
                        ? <EyeOff size={18} />
                        : <Eye size={18} />}
                    </button>
                  </div>

                  <p className="um-note">
                    Password must contain at least 12 characters.
                  </p>
                </div>
              )}

              {modal === "create" && (
                <label className="um-check">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={e =>
                      changeField("isActive", e.target.checked)
                    }
                  />
                  Active Account
                </label>
              )}

              <div className="um-modal-actions">
                <button
                  type="button"
                  className="um-button"
                  onClick={closeModal}
                  disabled={busy}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="um-button um-primary"
                  disabled={busy}
                >
                  {busy
                    ? <LoaderCircle
                        className="um-spin"
                        size={17}
                      />
                    : <Save size={17} />}

                  {modal === "create"
                    ? "Create User"
                    : modal === "edit"
                      ? "Save Changes"
                      : "Reset Password"}
                </button>
              </div>

            </form>
          </section>
        </div>
      )}

    </div>
  );
}
