import api from "./api";

export async function getUsers() {
  const response = await api.get("/admin/users");
  return response.data;
}

export async function getRoles() {
  const response = await api.get("/admin/users/roles");
  return response.data;
}

export async function createUser(data) {
  const response = await api.post("/admin/users", data);
  return response.data;
}

export async function updateUser(id, data) {
  const response = await api.put(`/admin/users/${id}`, data);
  return response.data;
}

export async function updateUserStatus(id, isActive) {
  const response = await api.patch(
    `/admin/users/${id}/status`,
    { isActive }
  );
  return response.data;
}

export async function resetUserPassword(id, password) {
  const response = await api.put(
    `/admin/users/${id}/password`,
    { password }
  );
  return response.data;
}
