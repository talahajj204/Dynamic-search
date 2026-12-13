import { ScanEye } from "lucide-react";
import { useEffect, useState } from "react";

import {
  Activity,
  RefreshCw,
  Database,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  AlertCircle,
  CheckCircle2
} from "lucide-react";

import { getExecutionLogs } from "../../services/logService";

function normalize(item) {
  return Object.fromEntries(
    Object.entries(item || {}).map(([key, value]) => [
      key.charAt(0).toLowerCase() + key.slice(1),
      value
    ])
  );
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleString();
}

export default function ExecutionLogs() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadLogs() {
      setLoading(true);
      setError("");
      setSelectedLog(null);

      try {
        const response = normalize(
          await getExecutionLogs(page, pageSize)
        );

        if (!active) return;

        setLogs((response.logs || []).map(normalize));

        setTotalRecords(response.totalRecords || 0);
        setTotalPages(
          Math.max(1, response.totalPages || 1)
        );

      } catch (err) {
        if (!active) return;

        setLogs([]);
        setError(
          err.response?.data?.message ||
          "Unable to load execution logs."
        );

      } finally {
        if (active) setLoading(false);
      }
    }

    loadLogs();

    return () => {
      active = false;
    };

  }, [page, pageSize, refresh]);

  function isSuccess(status) {
    return [
      "success",
      "testsuccess",
      "published"
    ].includes(String(status).toLowerCase());
  }

  const successful = logs.filter(
    (log) => isSuccess(log.status)
  ).length;

  const failed = logs.filter(
    (log) => /fail|error|timeout/i.test(log.status)
  ).length;

  return (
    <div className="el-page">

      <style>{`
        .el-page {
          display: flex;
          flex-direction: column;
          gap: 18px;
          color: #183153;
        }

        .el-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
        }

        .el-heading h1 {
          font-size: 24px;
          color: #08275b;
          margin: 0 0 6px;
        }

        .el-heading p {
          margin: 0;
          font-size: 13px;
          color: #64748b;
        }

        .el-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 15px;
          border: 1px solid #d5dfeb;
          border-radius: 8px;
          background: white;
          color: #083b82;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .el-button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .el-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
        }

        .el-stat {
          display: flex;
          align-items: center;
          gap: 14px;
          background: white;
          border: 1px solid #e3eaf3;
          border-radius: 12px;
          padding: 18px;
        }

        .el-stat-icon {
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #eaf3ff;
          color: #083b82;
        }

        .el-stat-icon.green {
          background: #e5f6ec;
          color: #16794b;
        }

        .el-stat-icon.red {
          background: #fff1f1;
          color: #b42318;
        }

        .el-stat h2 {
          margin: 0 0 5px;
          font-size: 22px;
          color: #08275b;
        }

        .el-stat p {
          margin: 0;
          font-size: 11px;
          color: #64748b;
        }

        .el-card {
          background: white;
          border: 1px solid #e3eaf3;
          border-radius: 12px;
          overflow: hidden;
        }

        .el-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          padding: 18px;
        }

        .el-toolbar h2 {
          margin: 0;
          color: #083b82;
          font-size: 16px;
        }

        .el-toolbar span {
          font-size: 12px;
          color: #64748b;
        }

        .el-scroll {
          overflow-x: auto;
        }

        .el-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          font-size: 13px;
        }

        .el-table th {
          background: #edf4fc;
          color: #083b82;
          padding: 13px;
          white-space: nowrap;
        }

        .el-table td {
          padding: 14px 13px;
          border-bottom: 1px solid #edf1f6;
          color: #334155;
        }

        .el-table tr:hover td {
          background: #f8faff;
        }

        .el-status {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          background: #f1f5f9;
          color: #64748b;
          white-space: nowrap;
        }

        .el-status.success {
          background: #e5f6ec;
          color: #16794b;
        }

        .el-status.failed {
          background: #fff1f1;
          color: #b42318;
        }

        .el-details {
          border: none;
          background: transparent;
          color: #1676d2;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
        }

        .el-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 15px;
          padding: 16px 18px;
          color: #64748b;
          font-size: 12px;
        }

        .el-pagination {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .el-select {
          margin-left: auto;
          border: 1px solid #d5dfeb;
          border-radius: 7px;
          background: white;
          color: #083b82;
          padding: 8px;
        }

        .el-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding: 40px;
          color: #64748b;
          font-size: 13px;
        }

        .el-error {
          padding: 14px;
          border-radius: 8px;
          background: #fff1f1;
          color: #b42318;
          font-size: 13px;
        }

        .el-overlay {
          position: fixed;
          inset: 0;
          background: #071b3b70;
          z-index: 2000;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .el-modal {
          background: white;
          border-radius: 14px;
          width: 100%;
          max-width: 500px;
          max-height: 85dvh;
          overflow-y: auto;
          padding: 24px;
        }

        .el-modal h2 {
          margin: 0 0 20px;
          color: #083b82;
          font-size: 19px;
        }

        .el-modal-row {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          padding: 12px 0;
          border-bottom: 1px solid #edf1f6;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .el-modal-row span {
          color: #64748b;
        }

        .el-modal-footer {
          display: flex;
          justify-content: flex-end;
          margin-top: 20px;
        }

        .el-spin {
          animation: el-spin 1s linear infinite;
        }

        @keyframes el-spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 1150px) {
          .el-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 550px) {
          .el-stats {
            grid-template-columns: 1fr;
          }
        }
      
        /* Centered records and details */

        .el-table .el-center,
        .el-table th:last-child,
        .el-table td:last-child {
          text-align: center !important;
          vertical-align: middle;
        }

        .el-table td:last-child button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          padding: 0;
          border: none;
          border-radius: 8px;
          background: #eaf3fc;
          color: #083b82;
          cursor: pointer;
          transition: background .2s, color .2s;
        }

        .el-table td:last-child button:hover {
          background: #1676d2;
          color: white;
        }

        .el-sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
        }

`}</style>

      <header className="el-heading">
        <div>
          <h1>Execution Logs</h1>
          <p>
            Monitor search activity and execution performance.
          </p>
        </div>

        <button
          className="el-button"
          disabled={loading}
          onClick={() => setRefresh((old) => old + 1)}
        >
          <RefreshCw
            size={16}
            className={loading ? "el-spin" : ""}
          />
          Refresh
        </button>
      </header>

      <section className="el-stats">

        <article className="el-stat">
          <div className="el-stat-icon">
            <Activity size={22} />
          </div>

          <div>
            <h2>{totalRecords}</h2>
            <p>Total Executions</p>
          </div>
        </article>

        <article className="el-stat">
          <div className="el-stat-icon green">
            <CheckCircle2 size={22} />
          </div>

          <div>
            <h2>{successful}</h2>
            <p>Successful on This Page</p>
          </div>
        </article>

        <article className="el-stat">
          <div className="el-stat-icon red">
            <AlertCircle size={22} />
          </div>

          <div>
            <h2>{failed}</h2>
            <p>Failed on This Page</p>
          </div>
        </article>

        

      </section>

      {error && (
        <div className="el-error" role="alert">
          {error}
        </div>
      )}

      <section className="el-card">

        <div className="el-toolbar">
          <h2>Execution History</h2>
          <span>{totalRecords} total records</span>
        </div>

        {loading ? (
          <div className="el-empty">
            <LoaderCircle
              size={28}
              className="el-spin"
            />
            Loading execution logs...
          </div>

        ) : (
          <>
            <div className="el-scroll">
              <table className="el-table">

                <thead>
                  <tr>
                    <th>Search Name</th>
                    <th>User</th>
                    <th>Executed At</th>
                    
                    <th className="el-center">Records</th>
                    <th>Status</th>
                    <th className="el-center">Details</th>
                  </tr>
                </thead>

                <tbody>
                  {logs.map((log, index) => (
                    <tr key={log.logId ?? index}>

                      <td>{log.searchName || "—"}</td>

                      <td>
                        {log.fullName ||
                         log.username ||
                         log.userName ||
                         log.userId ||
                         "—"}
                      </td>

                      <td>
                        {formatDate(log.executedAt)}
                      </td>

                      

                      <td className="el-center">{log.resultCount ?? "—"}</td>

                      <td>
                        <span className={
                          `el-status ${
                            isSuccess(log.status)
                              ? "success"
                              : /fail|error|timeout/i.test(log.status)
                                ? "failed"
                                : ""
                          }`
                        }>
                          {log.status || "Unknown"}
                        </span>
                      </td>

                      <td>
                        <button
                          className="el-details"
                          onClick={() => setSelectedLog(log)}
                        >
        <ScanEye size={20} aria-hidden="true" />
        <span className="el-sr-only">View Details</span>
      </button>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

            {logs.length === 0 && !error && (
              <div className="el-empty">
                <Database size={32} />
                No execution logs found.
              </div>
            )}
          </>
        )}

        <div className="el-footer">

          <span>
            Page {page} of {totalPages}
          </span>

          <select
            className="el-select"
            aria-label="Rows per page"
            value={pageSize}
            disabled={loading}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
          >
            {[10, 20, 50, 100].map((size) => (
              <option key={size} value={size}>
                {size} rows
              </option>
            ))}
          </select>

          <div className="el-pagination">

            <button
              className="el-button"
              aria-label="Previous page"
              disabled={page <= 1 || loading}
              onClick={() => setPage((old) => old - 1)}
            >
              <ChevronLeft size={16} />
            </button>

            <button
              className="el-button"
              aria-label="Next page"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((old) => old + 1)}
            >
              <ChevronRight size={16} />
            </button>

          </div>
        </div>

      </section>

      {selectedLog && (
        <div
          className="el-overlay"
          onClick={() => setSelectedLog(null)}
        >
          <section
            className="el-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Execution Details"
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Execution Details</h2>

            {[
              ["Log ID", selectedLog.logId],
              ["Search", selectedLog.searchName],
              ["User", selectedLog.fullName ||
                       selectedLog.username ||
                       selectedLog.userName ||
                       selectedLog.userId],
              ["Executed At", formatDate(selectedLog.executedAt)],
              ["Result Count", selectedLog.resultCount],
              ["Status", selectedLog.status],
              ["Error Message", selectedLog.errorMessage || "None"]
            ].map(([label, value]) => (
              <div className="el-modal-row" key={label}>
                <span>{label}</span>
                <strong>{value ?? "—"}</strong>
              </div>
            ))}

            <div className="el-modal-footer">
              <button
                className="el-button"
                onClick={() => setSelectedLog(null)}
              >
                Close
              </button>
            </div>

          </section>
        </div>
      )}

    </div>
  );
}
