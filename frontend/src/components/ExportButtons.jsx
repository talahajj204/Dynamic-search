import { useState } from "react";
import {
  FileSpreadsheet,
  FileText,
  LoaderCircle
} from "lucide-react";

import { exportSearch } from "../services/exportService";

export default function ExportButtons({
  searchId,
  parameters,
  canExport
}) {
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");

  if (!canExport) return null;

  async function handleExport(format) {
    setLoading(format);
    setError("");

    try {
      await exportSearch(searchId, parameters, format);
    } catch (err) {
      setError(
        err.response?.status === 403
          ? "You do not have export permission."
          : "Export failed. Please try again."
      );
    } finally {
      setLoading("");
    }
  }

  return (
    <div className="export-section">
      <style>{`
        .export-section {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .export-buttons {
          display: flex;
          justify-content: flex-end;
          flex-wrap: wrap;
          gap: 10px;
        }

        .export-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .export-csv {
          background: white;
          color: #083b82;
          border: 1px solid #b8cce5;
        }

        .export-excel {
          background: #16794b;
          color: white;
          border: 1px solid #16794b;
        }

        .export-button:hover {
          filter: brightness(0.95);
        }

        .export-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .export-error {
          color: #b42318;
          font-size: 13px;
          text-align: right;
        }

        .export-spin {
          animation: export-spin 1s linear infinite;
        }

        @keyframes export-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div className="export-buttons">
        <button
          className="export-button export-csv"
          disabled={Boolean(loading)}
          onClick={() => handleExport("csv")}
        >
          {loading === "csv" ? (
            <LoaderCircle size={16} className="export-spin" />
          ) : (
            <FileText size={16} />
          )}

          Export CSV
        </button>

        <button
          className="export-button export-excel"
          disabled={Boolean(loading)}
          onClick={() => handleExport("excel")}
        >
          {loading === "excel" ? (
            <LoaderCircle size={16} className="export-spin" />
          ) : (
            <FileSpreadsheet size={16} />
          )}

          Export Excel
        </button>
      </div>

      {error && (
        <span className="export-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
