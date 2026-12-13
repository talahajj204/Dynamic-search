import api from "./api";

export async function login(username, password) {
  const response = await api.post("/auth/login", {
    username,
    password,
  });

  return response.data;
}

export function logout() {
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
  sessionStorage.removeItem("expiresAt");
}

export function isAuthenticated() {
  const token = sessionStorage.getItem("token");
  const expiresAt = sessionStorage.getItem("expiresAt");

  return Boolean(
    token && expiresAt &&
    Date.parse(expiresAt) > Date.now()
  );
}
