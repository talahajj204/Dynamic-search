import { useState } from "react";
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Database
} from "lucide-react";

export default function ResultsTable({ result }) {
  const [filter, setFilter] = useState("");
  const [sort, setSort] = useState({
    column: "",
    direction: 1
  });

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const columns = (result.columns || [])
    .filter((column) => column.isVisible !== false)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  function formatValue(value, format) {
    if (value === null || value === undefined) {
      return "—";
    }

    switch (format?.toLowerCase()) {
      case "boolean":
        return value === true || value === 1
          ? "Yes"
          : "No";

      case "date":
        return String(value).slice(0, 10);

      case "currency":
        return Number(value).toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        });

      case "number":
        return Number(value).toLocaleString();

      default:
        return String(value);
    }
  }

  const rows = (result.rows || []).filter((row) =>
    columns.some((column) =>
      formatValue(
        row[column.columnName],
        column.format
      ).toLowerCase().includes(filter.toLowerCase())
    )
  );

  if (sort.column) {
    rows.sort((a, b) => {
      const x = a[sort.column];
      const y = b[sort.column];

      if (x == null) return y == null ? 0 : 1;
      if (y == null) return -1;

      const comparison =
        typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y), undefined, {
              numeric: true
            });

      return comparison * sort.direction;
    });
  }

  const totalPages = Math.max(
    1,
    Math.ceil(rows.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleRows = rows.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function sortBy(column) {
    setSort((previous) => ({
      column,
      direction:
        previous.column === column
          ? -previous.direction
          : 1
    }));

    setPage(1);
  }

  return (
    <section className="rt-container">

      <style>{`
        .rt-container {
          background: white;
          border: 1px solid #e3eaf3;
          border-radius: 12px;
          overflow: hidden;
        }

        .rt-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          padding: 16px;
          flex-wrap: wrap;
        }

        .rt-toolbar h3 {
          margin: 0 0 5px;
          font-size: 16px;
          color: #08275b;
        }

        .rt-toolbar p {
          margin: 0;
          font-size: 12px;
          color: #64748b;
        }

        .rt-filter {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border: 1px solid #d5dfeb;
          border-radius: 8px;
          color: #64748b;
        }

        .rt-filter input {
          border: none;
          outline: none;
          font-size: 13px;
          width: 150px;
        }

        .rt-scroll {
          overflow-x: auto;
        }

        .rt-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
          text-align: left;
        }

        .rt-table th {
          background: #edf4fc;
          color: #083b82;
          padding: 13px 15px;
          white-space: nowrap;
        }

        .rt-table th button {
          display: flex;
          align-items: center;
          gap: 8px;
          background: transparent;
          border: none;
          color: inherit;
          font-weight: 600;
          cursor: pointer;
          padding: 0;
        }

        .rt-table td {
          padding: 13px 15px;
          border-bottom: 1px solid #edf1f6;
          color: #334155;
        }

        .rt-table tbody tr:hover {
          background: #f5f9ff;
        }

        .rt-empty {
          padding: 40px;
          display: flex;
          align-items: center;
          flex-direction: column;
          gap: 12px;
          color: #64748b;
          font-size: 13px;
        }

        .rt-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          flex-wrap: wrap;
          padding: 14px 16px;
          color: #64748b;
          font-size: 12px;
        }

        .rt-pagination {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .rt-pagination button,
        .rt-footer select {
          border: 1px solid #d5dfeb;
          background: white;
          border-radius: 6px;
          padding: 6px;
          color: #083b82;
          cursor: pointer;
        }

        .rt-pagination button:disabled {
          opacity: 0.4;
          cursor: default;
        }
      `}</style>

      <div className="rt-toolbar">
        <div>
          <h3>Search Results</h3>
          <p>
            {result.totalRows} records returned
            · {result.durationMs} ms
          </p>
        </div>

        <div className="rt-filter">
          <Search size={16} />

          <input
            placeholder="Filter results..."
            aria-label="Filter results"
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      <div className="rt-scroll">
        <table className="rt-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.columnName}>
                  <button
                    onClick={() => sortBy(column.columnName)}
                  >
                    {column.displayLabel}
                    <ArrowUpDown size={13} />
                  </button>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {visibleRows.map((row, index) => (
              <tr key={index}>
                {columns.map((column) => (
                  <td key={column.columnName}>
                    {formatValue(
                      row[column.columnName],
                      column.format
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visibleRows.length === 0 && (
        <div className="rt-empty">
          <Database size={30} />
          No matching records found.
        </div>
      )}

      <div className="rt-footer">
        <span>
          {rows.length === 0
            ? "0 records"
            : `${(currentPage - 1) * pageSize + 1}–${Math.min(
                currentPage * pageSize,
                rows.length
              )} of ${rows.length}`}
        </span>

        <select
          aria-label="Rows per page"
          value={pageSize}
          onChange={(e) => {
            setPageSize(Number(e.target.value));
            setPage(1);
          }}
        >
          {[10, 25, 50, 100].map((size) => (
            <option key={size} value={size}>
              {size} rows
            </option>
          ))}
        </select>

        <div className="rt-pagination">
          <button
            aria-label="Previous page"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
          >
            <ChevronLeft size={16} />
          </button>

          {currentPage} / {totalPages}

          <button
            aria-label="Next page"
            disabled={currentPage >= totalPages}
            onClick={() => setPage(currentPage + 1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
