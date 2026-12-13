import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Layers3,
  Download,
  ArrowRight,
  FileBarChart,
  Database,
  ChartNoAxesColumnIncreasing,
  Users,
  Package,
  BriefcaseBusiness,
  LoaderCircle,
  AlertCircle,
  RefreshCw
} from "lucide-react";

import { getSearches } from "../services/searchService";

export default function Dashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(
    sessionStorage.getItem("user") || "{}"
  );

  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadSearches() {
    setLoading(true);
    setError("");

    try {
      const data = await getSearches();
      setSearches(data);
    } catch {
      setError("Unable to load available searches.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSearches();
  }, []);

  const categories = new Set(
    searches.map((item) => item.categoryId)
  ).size;

  const exportable = searches.filter(
    (item) => item.canExport
  ).length;

  const stats = [
    {
      label: "Available Searches",
      value: searches.length,
      icon: Search,
      color: "#1676d2",
      background: "#e8f2ff"
    },
    {
      label: "Search Categories",
      value: categories,
      icon: Layers3,
      color: "#7354c7",
      background: "#f0ebff"
    },
    {
      label: "Exportable Reports",
      value: exportable,
      icon: Download,
      color: "#16845b",
      background: "#e5f7ef"
    }
  ];

  function getCategoryIcon(category) {
    const name = (category || "").toLowerCase();

    if (name.includes("customer")) return Users;
    if (name.includes("sales")) return ChartNoAxesColumnIncreasing;
    if (name.includes("inventory")) return Package;
    if (name.includes("hr")) return BriefcaseBusiness;

    return FileBarChart;
  }

  return (
    <div className="dashboard-page">

      <style>{`
        .dashboard-page {
          max-width: 1600px;
          margin: auto;
        }

        .dashboard-heading {
          margin-bottom: 25px;
        }

        .dashboard-heading h1 {
          font-size: 28px;
          margin: 0 0 8px;
          color: #08275b;
        }

        .dashboard-heading p {
          color: #64748b;
          font-size: 14px;
          margin: 0;
        }

        .dashboard-welcome {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          min-height: 220px;
          padding: 35px;
          border-radius: 18px;
          background: linear-gradient(
            110deg, #083b82, #1676d2
          );
          color: white;
          box-shadow: 0 8px 25px #083b821a;
          margin-bottom: 25px;
        }

        .dashboard-welcome::before {
          content: "";
          position: absolute;
          width: 400px;
          height: 400px;
          border-radius: 50%;
          border: 50px solid #ffffff0d;
          right: -120px;
          top: -140px;
        }

        .dashboard-welcome-text {
          position: relative;
          z-index: 2;
        }

        .dashboard-welcome h2 {
          font-size: clamp(23px, 3vw, 32px);
          margin: 0 0 12px;
        }

        .dashboard-welcome p {
          max-width: 520px;
          font-size: 15px;
          color: #d5e8ff;
          line-height: 1.7;
          margin: 0 0 23px;
        }

        .dashboard-start {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          border: none;
          border-radius: 9px;
          padding: 13px 20px;
          background: white;
          color: #083b82;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .dashboard-start:hover {
          background: #e8f2ff;
        }

        .dashboard-illustration {
          position: relative;
          min-width: 190px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .dashboard-illustration-card {
          width: 145px;
          height: 145px;
          display: grid;
          place-items: center;
          border-radius: 24px;
          background: #ffffff24;
          border: 1px solid #ffffff40;
          transform: rotate(-10deg);
          box-shadow: 15px 20px 30px #08275b25;
          color: #e0efff;
        }

        .dashboard-illustration-search {
          position: absolute;
          bottom: 0;
          right: 0;
          color: white;
          filter: drop-shadow(0 8px 8px #08275b55);
        }

        .dashboard-stats {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
          margin-bottom: 35px;
        }

        .dashboard-stat {
          display: flex;
          align-items: center;
          gap: 18px;
          background: white;
          border: 1px solid #e3eaf3;
          padding: 24px;
          border-radius: 14px;
          box-shadow: 0 3px 12px #08275b05;
        }

        .dashboard-stat-icon {
          width: 55px;
          height: 55px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          flex-shrink: 0;
        }

        .dashboard-stat h3 {
          font-size: 28px;
          margin: 0 0 5px;
          color: #08275b;
        }

        .dashboard-stat p {
          font-size: 13px;
          color: #64748b;
          margin: 0;
        }

        .dashboard-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 20px;
        }

        .dashboard-section-heading h2 {
          margin: 0 0 6px;
          color: #08275b;
          font-size: 21px;
        }

        .dashboard-section-heading p {
          color: #64748b;
          font-size: 13px;
          margin: 0;
        }

        .dashboard-view-all {
          display: flex;
          align-items: center;
          gap: 7px;
          border: none;
          background: transparent;
          color: #1676d2;
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
          white-space: nowrap;
        }

        .dashboard-search-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }

        .dashboard-search-card {
          display: flex;
          flex-direction: column;
          background: white;
          border: 1px solid #e3eaf3;
          border-radius: 15px;
          padding: 24px;
          min-height: 245px;
          transition: 0.2s;
        }

        .dashboard-search-card:hover {
          border-color: #91bff0;
          transform: translateY(-3px);
          box-shadow: 0 8px 25px #08275b0c;
        }

        .dashboard-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .dashboard-card-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          background: #e8f2ff;
          color: #1676d2;
          border-radius: 12px;
        }

        .dashboard-category {
          background: #f1f5f9;
          color: #64748b;
          font-size: 11px;
          padding: 6px 10px;
          border-radius: 20px;
        }

        .dashboard-search-card h3 {
          font-size: 18px;
          color: #08275b;
          margin: 20px 0 10px;
        }

        .dashboard-search-card p {
          font-size: 13px;
          line-height: 1.7;
          color: #64748b;
          margin: 0 0 22px;
        }

        .dashboard-card-button {
          margin-top: auto;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 14px;
          border: 1px solid #c6def9;
          border-radius: 8px;
          background: #f5f9ff;
          color: #083b82;
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
        }

        .dashboard-card-button:hover {
          background: #083b82;
          color: white;
          border-color: #083b82;
        }

        .dashboard-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 15px;
          padding: 45px 20px;
          background: white;
          border: 1px solid #e3eaf3;
          border-radius: 14px;
          color: #64748b;
          text-align: center;
        }

        .dashboard-retry {
          display: flex;
          align-items: center;
          gap: 8px;
          border: none;
          background: #083b82;
          color: white;
          padding: 11px 18px;
          border-radius: 8px;
          cursor: pointer;
        }

        .dashboard-spinner {
          animation: dashboard-spin 1s linear infinite;
        }

        @keyframes dashboard-spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 1150px) {
          .dashboard-search-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .dashboard-stat {
            padding: 18px;
            gap: 12px;
          }
        }

        @media (max-width: 700px) {
          .dashboard-stats,
          .dashboard-search-grid {
            grid-template-columns: 1fr;
          }

          .dashboard-illustration {
            display: none;
          }

          .dashboard-welcome {
            padding: 25px;
          }

          .dashboard-heading h1 {
            font-size: 24px;
          }
        }
      
        /* Compact Dashboard */

        .dashboard-heading {
          margin-bottom: 18px;
        }

        .dashboard-heading h1 {
          font-size: 24px;
        }

        .dashboard-heading p {
          font-size: 13px;
        }

        .dashboard-welcome {
          min-height: 170px;
          padding: 24px;
          margin-bottom: 18px;
          border-radius: 14px;
        }

        .dashboard-welcome h2 {
          font-size: 25px;
          margin-bottom: 8px;
        }

        .dashboard-welcome p {
          font-size: 13px;
          margin-bottom: 16px;
        }

        .dashboard-start {
          padding: 10px 15px;
          font-size: 12px;
        }

        .dashboard-illustration {
          min-width: 150px;
          padding: 12px;
        }

        .dashboard-illustration-card {
          width: 110px;
          height: 110px;
        }

        .dashboard-illustration-card svg {
          width: 65px;
          height: 65px;
        }

        .dashboard-illustration-search {
          width: 65px;
          height: 65px;
        }

        .dashboard-stats {
          gap: 14px;
          margin-bottom: 24px;
        }

        .dashboard-stat {
          padding: 16px;
          gap: 13px;
          border-radius: 11px;
        }

        .dashboard-stat-icon {
          width: 43px;
          height: 43px;
          border-radius: 10px;
        }

        .dashboard-stat-icon svg {
          width: 22px;
          height: 22px;
        }

        .dashboard-stat h3 {
          font-size: 23px;
        }

        .dashboard-stat p {
          font-size: 12px;
        }

        .dashboard-section-heading {
          margin-bottom: 15px;
        }

        .dashboard-section-heading h2 {
          font-size: 19px;
        }

        .dashboard-search-grid {
          gap: 14px;
        }

        .dashboard-search-card {
          min-height: 195px;
          padding: 17px;
          border-radius: 12px;
        }

        .dashboard-card-icon {
          width: 40px;
          height: 40px;
        }

        .dashboard-search-card h3 {
          font-size: 16px;
          margin: 14px 0 7px;
        }

        .dashboard-search-card p {
          font-size: 12px;
          margin-bottom: 16px;
        }

        .dashboard-card-button {
          padding: 9px 11px;
          font-size: 12px;
        }

        @media (max-width: 700px) {
          .dashboard-welcome {
            padding: 20px;
          }

          .dashboard-welcome h2 {
            font-size: 22px;
          }

          .dashboard-stats,
          .dashboard-search-grid {
            grid-template-columns: 1fr;
          }
        }
    
      `}</style>

      <div className="dashboard-heading">
        <h1>Dashboard</h1>
        <p>Overview of your search and reporting workspace.</p>
      </div>

      <section className="dashboard-welcome">

        <div className="dashboard-welcome-text">
          <h2>
            Welcome, {user.fullName || user.username || "User"}!
          </h2>

          <p>
            Explore your data, execute dynamic searches,
            and generate reports from one centralized workspace.
          </p>

          <button
            className="dashboard-start"
            onClick={() => navigate("/search")}
          >
            Start Searching
            <ArrowRight size={18} />
          </button>
        </div>

        <div className="dashboard-illustration" aria-hidden="true">
          <div className="dashboard-illustration-card">
            <ChartNoAxesColumnIncreasing size={85} />
          </div>

          <Search
            size={85}
            className="dashboard-illustration-search"
          />
        </div>

      </section>

      <div className="dashboard-stats">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="dashboard-stat" key={stat.label}>

              <div
                className="dashboard-stat-icon"
                style={{
                  color: stat.color,
                  background: stat.background
                }}
              >
                <Icon size={26} />
              </div>

              <div>
                <h3>
                  {loading || error ? "—" : stat.value}
                </h3>
                <p>{stat.label}</p>
              </div>

            </div>
          );
        })}

      </div>

      <div className="dashboard-section-heading">
        <div>
          <h2>Available Searches</h2>
          <p>Select a search to explore your data.</p>
        </div>

        <button
          className="dashboard-view-all"
          onClick={() => navigate("/search")}
        >
          View All
          <ArrowRight size={16} />
        </button>
      </div>

      {loading ? (
        <div className="dashboard-state">
          <LoaderCircle
            size={32}
            className="dashboard-spinner"
          />
          Loading searches...
        </div>
      ) : error ? (
        <div className="dashboard-state">
          <AlertCircle size={35} />
          {error}

          <button
            className="dashboard-retry"
            onClick={loadSearches}
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      ) : searches.length === 0 ? (
        <div className="dashboard-state">
          <Database size={38} />
          No searches are available for your account.
        </div>
      ) : (
        <div className="dashboard-search-grid">

          {searches.map((item) => {
            const Icon = getCategoryIcon(item.categoryName);

            return (
              <article
                className="dashboard-search-card"
                key={item.searchId}
              >

                <div className="dashboard-card-top">
                  <div className="dashboard-card-icon">
                    <Icon size={25} />
                  </div>

                  <span className="dashboard-category">
                    {item.categoryName}
                  </span>
                </div>

                <h3>{item.searchName}</h3>

                <p>
                  {item.description || "Explore and filter your data."}
                </p>

                <button
                  className="dashboard-card-button"
                  onClick={() =>
                    navigate(`/search/${item.searchId}`)
                  }
                >
                  Open Search
                  <ArrowRight size={17} />
                </button>

              </article>
            );
          })}

        </div>
      )}

    </div>
  );
}
