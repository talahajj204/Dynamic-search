import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  User,
  LockKeyhole,
  Eye,
  EyeOff,
  LogIn,
  Search,
  ChartNoAxesColumnIncreasing,
  Database,
  LoaderCircle
} from "lucide-react";

import { login } from "../services/authService";

export default function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await login(username.trim(), password);

      sessionStorage.setItem("token", data.token);
      sessionStorage.setItem("user", JSON.stringify(data.user));
      sessionStorage.setItem("expiresAt", data.expiresAt);

      navigate("/dashboard", { replace: true });

    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid username or password.");
      } else if (err.response?.status === 429) {
        setError("Too many attempts. Please try again later.");
      } else if (!err.response) {
        setError("Unable to connect to the server.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">

      <style>{`
        .login-page {
          min-height: 100dvh;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          isolation: isolate;
          padding: 30px;
          background:
            radial-gradient(
              ellipse at 85% 15%,
              #f2f8ff 0%,
              transparent 45%
            ),
            linear-gradient(
              125deg,
              #91c2ed,
              #dceaf8 50%,
              #a8c9e8
            );
        }

        .login-card {
          width: 100%;
          max-width: 570px;
          position: relative;
          z-index: 5;
          padding: 45px 40px 36px;
          border-radius: 30px;
          background: rgba(255,255,255,0.95);
          border: 1px solid white;
          box-shadow: 0 25px 65px rgba(8,59,130,0.16);
          backdrop-filter: blur(20px);
        }

        .login-brand {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          margin-bottom: 35px;
          color: #08275b;
        }

        .brand-icon {
          position: relative;
          flex-shrink: 0;
          color: #126ac6;
        }

        .brand-chart {
          position: absolute;
          top: 13px;
          left: 13px;
        }

        .login-brand h1 {
          font-size: clamp(23px,3vw,34px);
          letter-spacing: -1.3px;
          line-height: 1.15;
          margin: 0;
        }

        .login-brand p {
          font-size: 21px;
          margin: 4px 0 0;
        }

        .login-heading {
          display: flex;
          align-items: center;
          gap: 20px;
          color: #08275b;
        }

        .login-heading span {
          flex: 1;
          height: 1px;
          background: #9ab7d8;
        }

        .login-heading h2 {
          margin: 0;
          font-size: 28px;
          white-space: nowrap;
        }

        .login-description {
          text-align: center;
          color: #38516f;
          font-size: 15px;
          line-height: 1.6;
          margin: 17px 0 30px;
        }

        .login-input {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 0 16px;
          height: 56px;
          border: 1px solid #c6cfda;
          border-radius: 12px;
          margin-bottom: 16px;
          color: #64748b;
          background: white;
          transition: 0.2s;
        }

        .login-input:focus-within {
          border-color: #1676d2;
          box-shadow: 0 0 0 4px #1676d215;
        }

        .login-input input {
          width: 100%;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          color: #102c50;
          font-size: 16px;
        }

        .password-toggle {
          display: flex;
          align-items: center;
          border: none;
          background: transparent;
          color: #64748b;
          cursor: pointer;
          padding: 0;
        }

        .login-button {
          width: 100%;
          height: 56px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          background: linear-gradient(100deg,#083b82,#0754ac);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 17px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 25px;
          transition: 0.2s;
        }

        .login-button:hover:not(:disabled) {
          box-shadow: 0 8px 20px #083b8235;
          transform: translateY(-2px);
        }

        .login-button:disabled {
          opacity: 0.7;
          cursor: wait;
        }

        .login-error {
          background: #fff0f0;
          color: #b42318;
          border: 1px solid #fecaca;
          border-radius: 10px;
          padding: 12px;
          font-size: 14px;
        }

        .login-footer {
          text-align: center;
          color: #64748b;
          font-size: 13px;
          margin-top: 25px;
        }

        .wave {
          position: absolute;
          width: 850px;
          height: 320px;
          border-radius: 50%;
          background: linear-gradient(
            135deg,#073779,#1676d2,#74b9ef
          );
          box-shadow: 0 35px 0 #65a8e055;
          z-index: -1;
        }

        .wave-top {
          top: -220px;
          left: -320px;
          transform: rotate(-30deg);
        }

        .wave-bottom {
          bottom: -220px;
          right: -320px;
          transform: rotate(-30deg);
        }

        .visual-left {
          position: absolute;
          left: -35px;
          top: 43%;
          transform: perspective(800px) rotateY(22deg);
          opacity: 0.75;
        }

        .laptop-screen {
          width: 310px;
          height: 220px;
          background: linear-gradient(135deg,#164e91,#75b5ef);
          border: 9px solid #6a90ba;
          border-radius: 14px;
          display: grid;
          place-items: center;
          color: #d4ebff;
          box-shadow: 15px 20px 45px #174d8333;
        }

        .laptop-base {
          width: 350px;
          height: 22px;
          border-radius: 0 0 30px 30px;
          background: linear-gradient(#e5edf7,#7295b8);
        }

        .visual-right {
          position: absolute;
          right: 3%;
          top: 25%;
          width: 280px;
          height: 350px;
          opacity: 0.85;
        }

        .report {
          position: absolute;
          width: 205px;
          height: 235px;
          background: linear-gradient(#ffffffd9,#d5eaffaa);
          border: 1px solid white;
          border-radius: 17px;
          box-shadow: 0 20px 35px #174d8322;
          color: #3184cc;
          padding: 25px;
        }

        .report-back {
          right: 0;
          transform: rotate(-12deg);
        }

        .report-front {
          top: 90px;
          left: 0;
          transform: rotate(-5deg);
        }

        .report-line {
          height: 8px;
          border-radius: 8px;
          background: #a4c7e9;
          margin: 12px 0;
        }

        .report-line.short {
          width: 60%;
        }

        .big-search {
          position: absolute;
          bottom: 0;
          right: -25px;
          color: #0754ac;
          filter: drop-shadow(0 8px 10px #083b8244);
        }

        .spinner {
          animation: login-spin 1s linear infinite;
        }

        @keyframes login-spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 1050px) {
          .visual-left,
          .visual-right {
            opacity: 0.25;
          }
        }

        @media (max-width: 600px) {
          .login-page {
            padding: 20px;
          }

          .login-card {
            padding: 30px 22px;
            border-radius: 22px;
          }

          .login-brand {
            gap: 8px;
          }

          .login-brand p {
            font-size: 15px;
          }

          .brand-icon {
            scale: 0.8;
          }

          .visual-left,
          .visual-right {
            display: none;
          }
        }
      
        .forgot-password-row {
          display: flex;
          justify-content: flex-end;
          margin-top: -3px;
          margin-bottom: 12px;
        }

        .forgot-password-link {
          color: #083b82;
          font-size: 13px;
          font-weight: 600;
          text-decoration: none;
        }

        .forgot-password-link:hover {
          color: #1676d2;
          text-decoration: underline;
        }

      
        /* Transparent Login Design */

        .login-card {
          background: transparent;
          border: none;
          box-shadow: none;
          backdrop-filter: none;
          -webkit-backdrop-filter: none;
        }

        .login-input {
          background: rgba(255, 255, 255, 0.45);
          border: 1px solid rgba(8, 59, 130, 0.25);
          backdrop-filter: blur(8px);
        }

        .login-input:focus-within {
          background: rgba(255, 255, 255, 0.65);
          border-color: #1676d2;
        }

        .login-button {
          margin-top: 12px;
        }

        .forgot-password-row {
          display: flex;
          justify-content: center;
          align-items: center;
          margin-top: 20px;
          margin-bottom: 0;
        }

        .forgot-password-link {
          color: #083b82;
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
        }

        .forgot-password-link:hover {
          text-decoration: underline;
        }

        .login-footer {
          margin-top: 24px;
          color: #38516f;
        }

        @media (max-width: 600px) {
          .login-card {
            padding: 25px 12px;
          }

          .login-heading {
            gap: 10px;
          }

          .login-heading h2 {
            font-size: 24px;
          }

          .login-input {
            height: 54px;
          }

          .login-button {
            height: 54px;
          }
        }

      
        /* Compact Login Form */

        .login-card form {
          width: 100%;
          max-width: 380px;
          margin-left: auto;
          margin-right: auto;
        }

        .login-card .login-input {
          width: 100%;
          height: 48px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.45);
        }

        .login-input input {
          font-size: 15px;
          min-width: 0;
        }

        .login-card .login-button {
          width: 100%;
          height: 48px;
          font-size: 16px;
          border-radius: 10px;
        }

        .forgot-password-row {
          justify-content: center;
          margin-top: 18px;
        }

        @media (max-width: 600px) {
          .login-card form {
            max-width: 320px;
          }
        }

        /* Final Search Login Design */

        .login-page {
          min-height: 100dvh !important;
          background: url('/search-background.svg')
                      center center / cover no-repeat !important;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          padding: 24px;
        }

        .login-page::before,
        .login-page::after {
          display: none !important;
        }

        .login-page > :not(.login-card) {
          display: none !important;
        }

        .login-page > .login-card {
          position: relative;
          z-index: 2;
          width: 100%;
          max-width: 580px;
          padding: 24px 15px;
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          backdrop-filter: none !important;
        }

        .login-card::before,
        .login-card::after {
          display: none !important;
        }

        .login-card form {
          width: 100%;
          max-width: 360px !important;
          margin: 24px auto 0;
        }

        .login-card .login-input {
          width: 100%;
          height: 48px !important;
          background: rgba(255,255,255,.55) !important;
          border: 1px solid #b3cdea !important;
          border-radius: 11px;
          backdrop-filter: blur(5px);
        }

        .login-card .login-input:focus-within {
          border-color: #1676d2 !important;
          box-shadow: 0 0 0 3px rgba(22,118,210,.09);
        }

        .login-input input {
          background: transparent !important;
          font-size: 15px;
          color: #09295c;
        }

        .login-card .login-button {
          width: 100%;
          height: 50px !important;
          border-radius: 11px;
          background: linear-gradient(
            110deg, #073581, #0860cf
          ) !important;
          margin-top: 12px;
          font-size: 16px;
          box-shadow: none;
        }

        .login-description {
          text-align: center;
          color: #183a67;
          line-height: 1.7;
        }

        .forgot-password-row {
          display: flex;
          justify-content: center !important;
          margin-top: 20px;
        }

        .forgot-password-link {
          color: #084b9e;
          font-weight: 600;
          font-size: 14px;
        }

        .login-footer {
          color: #24456e;
          text-align: center;
          margin-top: 24px;
        }

        @media (max-width: 600px) {
          .login-page {
            padding: 18px;
            background-position: center !important;
          }

          .login-page > .login-card {
            padding: 20px 5px;
          }

          .login-card form {
            max-width: 320px !important;
          }

          .login-card .login-input,
          .login-card .login-button {
            height: 48px !important;
          }
        }
`}</style>

      <div className="wave wave-top" />
      <div className="wave wave-bottom" />

      <div className="visual-left" aria-hidden="true">
        <div className="laptop-screen">
          <ChartNoAxesColumnIncreasing size={150} />
        </div>
        <div className="laptop-base" />
      </div>

      <div className="visual-right" aria-hidden="true">
        <div className="report report-back">
          <ChartNoAxesColumnIncreasing size={100} />
        </div>

        <div className="report report-front">
          <Database size={42} />
          <div className="report-line" />
          <div className="report-line short" />
          <ChartNoAxesColumnIncreasing size={90} />
        </div>

        <Search className="big-search" size={150} />
      </div>

      <section className="login-card">

        <div className="login-brand">
          <div className="brand-icon">
            <Search size={76} strokeWidth={2.5} />
            <ChartNoAxesColumnIncreasing
              className="brand-chart"
              size={31}
              strokeWidth={3}
            />
          </div>

          <div>
            <h1>Dynamic Search</h1>
            <p>& Reporting Engine</p>
          </div>
        </div>

        <div className="login-heading">
          <span />
          <h2>Sign In</h2>
          <span />
        </div>

        <p className="login-description">
          Access your account to search reports,
          manage configurations, and view system data.
        </p>

        <form onSubmit={handleSubmit}>

          <div className="login-input">
            <User size={21} />

            <input
              type="text"
              placeholder="Username"
              aria-label="Username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="login-input">
            <LockKeyhole size={21} />

            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              aria-label="Password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              className="password-toggle"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>


          

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? (
              <LoaderCircle className="spinner" size={22} />
            ) : (
              <LogIn size={22} />
            )}

            {loading ? "Signing in..." : "Sign In"}
          </button>

        
          <div className="forgot-password-row">
            <Link
              to="/forgot-password"
              className="forgot-password-link"
            >
              Forgot Password?
            </Link>
          </div>
        </form>

        <div className="login-footer">
          Secure access to your workspace
        </div>

      </section>
    </main>
  );
}
