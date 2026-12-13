import { Users } from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  Settings2,
  ShieldCheck,
  ClipboardList,
  LogOut,
  Menu,
  X,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  ChartNoAxesColumnIncreasing,
  UserRound
} from "lucide-react";

import { logout } from "../services/authService";

export default function MainLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const user = JSON.parse(
    sessionStorage.getItem("user") || "{}"
  );

  const roles = user.roles || [];
  const isAdmin = roles.includes("Admin");

  const links = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard
    },
    {
      name: "Dynamic Search",
      path: "/search",
      icon: Search
    }
  ];

  const adminLinks = [
    {
      name: "Search Management",
      path: "/admin/searches",
      icon: Settings2
    },
    {
      name: "User Management",
      path: "/admin/users",
      icon: Users
    },
    {
      name: "Permissions",
      path: "/admin/permissions",
      icon: ShieldCheck
    },
    {
      name: "Execution Logs",
      path: "/admin/logs",
      icon: ClipboardList
    }
  ];

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  function renderLink(item) {
    const Icon = item.icon;

    return (
      <NavLink
        key={item.path}
        to={item.path}
        title={item.name}
        onClick={() => setSidebarOpen(false)}
        className={({ isActive }) =>
          "ds-nav-link" + (isActive ? " active" : "")
        }
      >
        <Icon size={20} />
        <span>{item.name}</span>
      </NavLink>
    );
  }

  return (
    <div className={
      "ds-layout" + (sidebarCollapsed ? " collapsed" : "")
    }>

      <style>{`
        .ds-layout {
          min-height: 100dvh;
          display: flex;
          background: #f5f8fc;
          color: #183153;
        }

        .ds-sidebar {
          width: 260px;
          height: 100dvh;
          position: fixed;
          top: 0;
          left: 0;
          display: flex;
          flex-direction: column;
          background: linear-gradient(
            165deg, #08275b, #083b82
          );
          color: white;
          padding: 25px 16px;
          z-index: 100;
          overflow-y: auto;
        }

        .ds-brand {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 5px 5px 30px;
          border-bottom: 1px solid #ffffff20;
        }

        .ds-brand-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          background: #ffffff18;
          border-radius: 12px;
          flex-shrink: 0;
        }

        .ds-brand h2 {
          font-size: 18px;
          margin: 0;
          color: white;
        }

        .ds-brand p {
          font-size: 12px;
          margin: 5px 0 0;
          color: #b8d6f6;
        }

        .ds-nav-label {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 1.4px;
          color: #9bbce5;
          padding: 28px 12px 12px;
        }

        .ds-nav-link {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 14px 12px;
          margin-bottom: 6px;
          color: #d5e5fa;
          text-decoration: none;
          border-radius: 9px;
          font-size: 14px;
          transition: 0.2s;
        }

        .ds-nav-link:hover {
          background: #ffffff12;
          color: white;
        }

        .ds-nav-link.active {
          background: #1676d2;
          color: white;
          box-shadow: 0 5px 15px #001c4930;
        }

        .ds-sidebar-footer {
          margin-top: auto;
          padding-top: 25px;
        }

        .ds-logout {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 13px;
          border: none;
          background: #ffffff0c;
          color: #d5e5fa;
          padding: 14px 12px;
          border-radius: 9px;
          cursor: pointer;
        }

        .ds-logout:hover {
          background: #ffffff20;
        }

        .ds-main {
          margin-left: 260px;
          width: calc(100% - 260px);
          min-width: 0;
        }

        .ds-navbar {
          min-height: 76px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 15px 30px;
          background: white;
          border-bottom: 1px solid #e2e8f0;
          position: sticky;
          top: 0;
          z-index: 50;
        }

        .ds-navbar-title {
          font-size: 17px;
          font-weight: 600;
          color: #08275b;
        }

        .ds-profile {
          position: relative;
        }

        .ds-profile-button {
          display: flex;
          align-items: center;
          gap: 12px;
          border: none;
          background: transparent;
          cursor: pointer;
          color: #183153;
          text-align: left;
        }

        .ds-avatar {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #e5f0ff;
          color: #1676d2;
          flex-shrink: 0;
        }

        .ds-profile-name {
          font-size: 14px;
          font-weight: 600;
        }

        .ds-profile-role {
          font-size: 12px;
          color: #64748b;
          margin-top: 4px;
        }

        .ds-profile-menu {
          position: absolute;
          top: 55px;
          right: 0;
          width: 220px;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 8px;
          box-shadow: 0 10px 30px #08275b15;
        }

        .ds-profile-email {
          font-size: 12px;
          color: #64748b;
          padding: 12px;
          overflow-wrap: anywhere;
          border-bottom: 1px solid #e2e8f0;
        }

        .ds-profile-menu button {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          border: none;
          background: transparent;
          padding: 12px;
          color: #b42318;
          cursor: pointer;
          border-radius: 7px;
        }

        .ds-profile-menu button:hover {
          background: #fff1f1;
        }

        .ds-content {
          padding: 30px;
        }

        .ds-mobile-menu {
          display: none;
          border: none;
          background: transparent;
          color: #083b82;
          cursor: pointer;
        }

        .ds-overlay {
          display: none;
        }

        @media (max-width: 900px) {
          .ds-sidebar {
            transform: translateX(-100%);
            transition: transform 0.25s;
          }

          .ds-sidebar.open {
            transform: translateX(0);
          }

          .ds-main {
            margin-left: 0;
            width: 100%;
          }

          .ds-mobile-menu {
            display: flex;
          }

          .ds-overlay {
            display: block;
            position: fixed;
            inset: 0;
            background: #08275b66;
            z-index: 90;
          }

          .ds-navbar-title {
            display: none;
          }
        }

        @media (max-width: 600px) {
          .ds-navbar {
            padding: 12px 16px;
          }

          .ds-content {
            padding: 18px;
          }

          .ds-profile-name {
            max-width: 130px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      
        .ds-sidebar {
          width: 230px;
          padding: 20px 12px;
          transition: width 0.25s, transform 0.25s;
        }

        .ds-main {
          margin-left: 230px;
          width: calc(100% - 230px);
          transition: margin-left 0.25s, width 0.25s;
        }

        .ds-navbar {
          min-height: 62px;
          padding: 10px 22px;
        }

        .ds-navbar-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .ds-navbar-title {
          font-size: 14px;
        }

        .ds-collapse-button {
          display: grid;
          place-items: center;
          width: 34px;
          height: 34px;
          border: 1px solid #dce5f0;
          border-radius: 7px;
          background: white;
          color: #083b82;
          cursor: pointer;
        }

        .ds-collapse-button:hover {
          background: #e8f2ff;
        }

        .ds-content {
          padding: 22px;
        }

        .ds-brand {
          padding: 5px 4px 22px;
          gap: 9px;
        }

        .ds-brand h2 {
          font-size: 16px;
          white-space: nowrap;
        }

        .ds-brand p {
          font-size: 11px;
        }

        .ds-nav-label {
          padding: 23px 10px 10px;
          font-size: 10px;
        }

        .ds-nav-link {
          padding: 11px 10px;
          font-size: 13px;
          gap: 10px;
          white-space: nowrap;
        }

        .ds-nav-link svg,
        .ds-logout svg {
          flex-shrink: 0;
        }

        .ds-avatar {
          width: 35px;
          height: 35px;
        }

        @media (min-width: 901px) {
          .ds-layout.collapsed .ds-sidebar {
            width: 70px;
            padding: 20px 10px;
          }

          .ds-layout.collapsed .ds-main {
            margin-left: 70px;
            width: calc(100% - 70px);
          }

          .ds-layout.collapsed .ds-brand {
            justify-content: center;
            padding: 5px 0 22px;
          }

          .ds-layout.collapsed .ds-brand > div:last-child,
          .ds-layout.collapsed .ds-nav-label,
          .ds-layout.collapsed .ds-nav-link span,
          .ds-layout.collapsed .ds-logout span {
            display: none;
          }

          .ds-layout.collapsed .ds-nav-link,
          .ds-layout.collapsed .ds-logout {
            justify-content: center;
            padding: 13px 0;
          }

          .ds-layout.collapsed .ds-brand {
            margin-bottom: 20px;
          }
        }

        @media (max-width: 900px) {
          .ds-main {
            margin-left: 0;
            width: 100%;
          }

          .ds-collapse-button {
            display: none;
          }

          .ds-sidebar {
            width: 230px;
          }
        }

        @media (max-width: 600px) {
          .ds-content {
            padding: 15px;
          }

          .ds-navbar {
            padding: 10px 15px;
          }
        }
    
      `}</style>

      {sidebarOpen && (
        <div
          className="ds-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={
        "ds-sidebar" + (sidebarOpen ? " open" : "")
      }>

        <div className="ds-brand">
          <div className="ds-brand-icon">
            <ChartNoAxesColumnIncreasing size={27} />
          </div>

          <div>
            <h2>Dynamic Search</h2>
            <p>Reporting Engine</p>
          </div>
        </div>

        <div className="ds-nav-label">
          WORKSPACE
        </div>

        {links.map(renderLink)}

        {isAdmin && (
          <>
            <div className="ds-nav-label">
              ADMINISTRATION
            </div>

            {adminLinks.map(renderLink)}
          </>
        )}

        <div className="ds-sidebar-footer">
          <button
            title="Logout"
            className="ds-logout"
            onClick={handleLogout}
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>

      </aside>

      <div className="ds-main">

        <header className="ds-navbar">

          <button
            className="ds-mobile-menu"
            aria-label="Toggle navigation"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X /> : <Menu />}
          </button>

          <div className="ds-navbar-left">
          <button
            className="ds-collapse-button"
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!sidebarCollapsed}
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            {sidebarCollapsed
              ? <PanelLeftOpen size={21} />
              : <PanelLeftClose size={21} />}
          </button>

          <div className="ds-navbar-title">
            Dynamic Search & Reporting Engine
          </div>
        </div>

          <div className="ds-profile">

            <button
              className="ds-profile-button"
              aria-expanded={profileOpen}
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <div className="ds-avatar">
                <UserRound size={22} />
              </div>

              <div>
                <div className="ds-profile-name">
                  {user.fullName || user.username}
                </div>

                <div className="ds-profile-role">
                  {roles.join(", ")}
                </div>
              </div>

              <ChevronDown size={16} />
            </button>

            {profileOpen && (
              <div className="ds-profile-menu">
                <div className="ds-profile-email">
                  {user.email}
                </div>

                <button onClick={handleLogout}>
                  <LogOut size={17} />
                  Sign Out
                </button>
              </div>
            )}

          </div>

        </header>

        <main className="ds-content">
          <Outlet />
        </main>

      </div>
    </div>
  );
}
