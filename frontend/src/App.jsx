import ForgotPassword from "./pages/ForgotPassword";
import UserManagement from "./pages/admin/UserManagement";
import ExecutionLogs from "./pages/admin/ExecutionLogs";
import Permissions from "./pages/admin/Permissions";
import SearchManagement from "./pages/admin/SearchManagement";
import SearchPage from "./pages/SearchPage";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import MainLayout from "./layouts/MainLayout";
import { isAuthenticated } from "./services/authService";

function ProtectedRoute({ children }) {
  return isAuthenticated()
    ? children
    : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const user = JSON.parse(
    sessionStorage.getItem("user") || "{}"
  );

  return user.roles?.includes("Admin")
    ? children
    : <Navigate to="/dashboard" replace />;
}

function Placeholder({ title }) {
  return (
    <section>
      <h1>{title}</h1>
      <p>This page is under development.</p>
    </section>
  );
}

function LoginRoute() {
  return isAuthenticated()
    ? <Navigate to="/dashboard" replace />
    : <Login />;
}

function HomeRoute() {
  return (
    <Navigate
      to={isAuthenticated() ? "/dashboard" : "/login"}
      replace
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />


        <Route path="/" element={<HomeRoute />} />

        <Route path="/login" element={<LoginRoute />} />

        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/search"
            element={<SearchPage />}
          />

          <Route
            path="/search/:searchId"
            element={<SearchPage />}
          />

          <Route
            path="/admin/searches"
            element={
              <AdminRoute>
                <SearchManagement />
              </AdminRoute>
            }
          />

          
          <Route
            path="/admin/users"
            element={
              <AdminRoute>
                <UserManagement />
              </AdminRoute>
            }
          />

<Route
            path="/admin/permissions"
            element={
              <AdminRoute>
                <Permissions />
              </AdminRoute>
            }
          />

          <Route
            path="/admin/logs"
            element={
              <AdminRoute>
                <ExecutionLogs />
              </AdminRoute>
            }
          />

        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}
