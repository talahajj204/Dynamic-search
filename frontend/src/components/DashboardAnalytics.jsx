import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Users,
  Activity,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Plus,
  ClipboardList,
  ArrowRight,
  AlertCircle,
  Database,
  RefreshCw
} from "lucide-react";

import api from "../services/api";

export default function DashboardAnalytics() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        setError("");

        const response = await api.get(
          "/dashboard/overview"
        );

        if (active) {
          setData(response.data);
        }
      } catch {
        if (active) {
          setError("Unable to load dashboard overview.");
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [refresh]);

  const stats = data?.stats || {};

  const total = Number(stats.executionsToday || 0);
  const successful = Number(stats.successful || 0);
  const failed = Number(stats.failed || 0);

  const rate = total
    ? Number((successful / total * 100).toFixed(1))
    : 0;

  const cards = [
    {
      label: "Total Searches",
      value: stats.totalSearches ?? 0,
      Icon: Search,
      color: "#1676d2",
      background: "#e8f2ff"
    },
    {
      label: "Active Users",
      value: stats.activeUsers ?? 0,
      Icon: Users,
      color: "#7955c7",
      background: "#f0eaff"
    },
    {
      label: "Executions Today",
      value: total,
      Icon: Activity,
      color: "#1676d2",
      background: "#e8f2ff"
    }
  ];

  const actions = [
    {
      title: "Create Search",
      description: "Register a dynamic search",
      Icon: Plus,
      path: "/admin/searches"
    },
    {
      title: "View Logs",
      description: "Monitor search executions",
      Icon: ClipboardList,
      path: "/admin/logs"
    },
    {
      title: "Manage Permissions",
      description: "Configure user and role access",
      Icon: ShieldCheck,
      path: "/admin/permissions"
    },
    {
      title: "Dynamic Search",
      description: "Explore available reports",
      Icon: Search,
      path: "/search"
    }
  ];

  return (
    <div className="overview-page">

      <style>{`
        .overview-page {
          display: flex;
          flex-direction: column;
          gap: 16px;
          color: #183153;
        }

        .ov-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
        }

        .ov-stat {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 18px;
          background: white;
          border: 1px solid #e3eaf3;
          border-radius: 12px;
        }

        .ov-stat-icon {
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          border-radius: 11px;
          display: grid;
          place-items: center;
        }

        .ov-stat strong {
          display: block;
          font-size: 25px;
          color: #08275b;
          margin-bottom: 5px;
        }

        .ov-stat span {
          font-size: 12px;
          color: #64748b;
        }

        .ov-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          align-items: stretch;
        }

        .ov-card {
          background: white;
          border: 1px solid #e3eaf3;
          border-radius: 12px;
          padding: 17px;
          min-width: 0;
          display: flex;
          flex-direction: column;
        }

        .ov-heading {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #083b82;
          padding-bottom: 15px;
          border-bottom: 1px solid #edf1f6;
          margin-bottom: 15px;
        }

        .ov-heading h2 {
          font-size: 15px;
          margin: 0;
        }

        .ov-refresh {
          margin-left: auto;
          border: none;
          background: transparent;
          color: #1676d2;
          cursor: pointer;
        }

        .ov-event {
          position: relative;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 0 13px 15px;
          margin-left: 5px;
          border-left: 1px solid #b8d5f2;
        }

        .ov-event::before {
          content: "";
          position: absolute;
          left: -5px;
          top: 23px;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: white;
          border: 1px solid #1676d2;
        }

        .ov-event-icon {
          background: #edf5ff;
          color: #1676d2;
          padding: 8px;
          border-radius: 8px;
          display: flex;
          flex-shrink: 0;
        }

        .ov-event-text {
          flex: 1;
          min-width: 0;
        }

        .ov-event-text strong {
          font-size: 12px;
          color: #08275b;
          overflow-wrap: anywhere;
        }

        .ov-event-text p {
          font-size: 10px;
          color: #64748b;
          margin: 5px 0;
          line-height: 1.5;
        }

        .ov-status {
          font-size: 10px;
          padding: 5px 8px;
          border-radius: 20px;
          background: #f1f5f9;
          color: #64748b;
        }

        .ov-status.success {
          background: #e5f6ec;
          color: #16845b;
        }

        .ov-status.failed {
          background: #fff1f1;
          color: #b42318;
        }

        .ov-link {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: auto;
          padding-top: 18px;
          border: none;
          background: transparent;
          color: #083b82;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }

        .ov-ring {
          width: 165px;
          height: 165px;
          border-radius: 50%;
          margin: 10px auto 24px;
          display: grid;
          place-items: center;
        }

        .ov-ring-inner {
          width: 139px;
          height: 139px;
          border-radius: 50%;
          background: white;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          color: #083b82;
        }

        .ov-ring-inner strong {
          font-size: 30px;
        }

        .ov-ring-inner span {
          color: #64748b;
          font-size: 12px;
        }

        .ov-health-bottom {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          background: #f5f8fc;
          border-radius: 9px;
          padding: 16px 5px;
          margin-top: auto;
        }

        .ov-health-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          text-align: center;
          border-right: 1px solid #e3eaf3;
        }

        .ov-health-item:last-child {
          border: none;
        }

        .ov-health-item strong {
          font-size: 19px;
          color: #08275b;
        }

        .ov-health-item span {
          font-size: 11px;
          color: #64748b;
        }

        .ov-action {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 10px;
          border: 1px solid #e3eaf3;
          border-radius: 9px;
          background: #f8faff;
          margin-bottom: 10px;
          width: 100%;
          text-align: left;
          cursor: pointer;
          color: #083b82;
          transition: .2s;
        }

        .ov-action:hover {
          background: #eaf3ff;
          border-color: #9cc7f0;
          transform: translateY(-2px);
        }

        .ov-action-icon {
          padding: 9px;
          display: flex;
          border-radius: 8px;
          background: #e1efff;
          color: #1676d2;
        }

        .ov-action-text {
          flex: 1;
        }

        .ov-action-text strong {
          display: block;
          font-size: 12px;
        }

        .ov-action-text span {
          display: block;
          font-size: 10px;
          color: #64748b;
          margin-top: 5px;
          line-height: 1.4;
        }

        .ov-state {
          padding: 25px;
          background: white;
          border-radius: 12px;
          color: #64748b;
          text-align: center;
          font-size: 13px;
        }

        @media (max-width: 1200px) {
          .ov-grid {
            grid-template-columns: 1fr 1fr;
          }

          .ov-grid > :last-child {
            grid-column: 1 / -1;
          }

          .ov-stats {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 650px) {
          .ov-grid {
            grid-template-columns: 1fr;
          }

          .ov-stat {
            padding: 12px;
          }

          .ov-stat strong {
            font-size: 20px;
          }
        }

        @media (max-width: 400px) {
          .ov-stats {
            grid-template-columns: 1fr;
          }
        }
      
        /* Align dashboard grids */
        .ov-stats,
        .ov-grid {
          gap: 14px;
        }

`}</style>

      {error ? (
        <div className="ov-state" role="alert">
          {error}

          <button
            className="ov-link"
            style={{ margin: "auto" }}
            onClick={() => setRefresh(v => v + 1)}
          >
            Try Again
          </button>
        </div>

      ) : !data ? (

        <div className="ov-state">
          Loading dashboard...
        </div>

      ) : (
        <>

          {/* Statistics */}

          <div className="ov-stats">
            {cards.map(({
              label,
              value,
              Icon,
              color,
              background
            }) => (
              <div className="ov-stat" key={label}>

                <div
                  className="ov-stat-icon"
                  style={{ color, background }}
                >
                  <Icon size={22} />
                </div>

                <div>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>

              </div>
            ))}
          </div>

          <div className="ov-grid">

            {/* Recent Activity */}

            <section className="ov-card">

              <div className="ov-heading">
                <Activity size={19} />
                <h2>Recent Activity</h2>

                <button
                  className="ov-refresh"
                  title="Refresh activity"
                  aria-label="Refresh activity"
                  onClick={() => setRefresh(v => v + 1)}
                >
                  <RefreshCw size={15} />
                </button>
              </div>

              {data.recent.length === 0 && (
                <p className="ov-state">
                  No recent activity.
                </p>
              )}

              {data.recent.map(event => {

                const success =
                  /^(success|testsuccess|published)$/i
                    .test(event.status);

                const failure =
                  /fail|error|timeout/i.test(event.status);

                return (
                  <div
                    className="ov-event"
                    key={event.logId}
                  >

                    <div className="ov-event-icon">
                      <Search size={15} />
                    </div>

                    <div className="ov-event-text">

                      <strong>{event.searchName}</strong>

                      <p>
                        {event.fullName}
                        <br />
                        {event.resultCount ?? "—"} records
                        {" · "}
                        {new Date(
                          event.executedAt
                        ).toLocaleTimeString()}
                      </p>

                    </div>

                    <span className={`ov-status ${
                      success
                        ? "success"
                        : failure
                          ? "failed"
                          : ""
                    }`}>
                      {event.status}
                    </span>

                  </div>
                );
              })}

              <button
                className="ov-link"
                onClick={() => navigate("/admin/logs")}
              >
                View Execution Logs
                <ArrowRight size={15} />
              </button>

            </section>

            {/* Execution Health */}

            <section className="ov-card">

              <div className="ov-heading">
                <ShieldCheck size={19} />
                <h2>Execution Health</h2>
              </div>

              <div
                className="ov-ring"
                style={{
                  background: total
                    ? `conic-gradient(
                        #1676d2 ${rate}%,
                        #e3eaf3 ${rate}% 100%
                      )`
                    : "#e3eaf3"
                }}
              >

                <div className="ov-ring-inner">
                  <Database size={25} />

                  <strong>
                    {total ? `${rate}%` : "—"}
                  </strong>

                  <span>Success Rate Today</span>
                </div>

              </div>

              <div className="ov-health-bottom">

                <div className="ov-health-item">

                  <CheckCircle2
                    size={21}
                    color="#16845b"
                  />

                  <strong>{successful}</strong>
                  <span>Successful</span>

                </div>

                <div className="ov-health-item">

                  <AlertCircle
                    size={21}
                    color="#b42318"
                  />

                  <strong>{failed}</strong>
                  <span>Failed</span>

                </div>

              </div>

            </section>

            {/* Quick Actions */}

            <section className="ov-card">

              <div className="ov-heading">
                <Zap size={19} />
                <h2>Quick Actions</h2>
              </div>

              {actions.map(({
                title,
                description,
                Icon,
                path
              }) => (
                <button
                  className="ov-action"
                  key={title}
                  onClick={() => navigate(path)}
                >

                  <div className="ov-action-icon">
                    <Icon size={19} />
                  </div>

                  <div className="ov-action-text">
                    <strong>{title}</strong>
                    <span>{description}</span>
                  </div>

                  <ArrowRight size={15} />

                </button>
              ))}

            </section>

          </div>
        </>
      )}

    </div>
  );
}
