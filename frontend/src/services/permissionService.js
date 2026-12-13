import api from "./api";

export async function getRoles() {
  const response = await api.get(
    "/admin/permissions/roles"
  );

  return response.data;
}

export async function getUsers() {
  const response = await api.get(
    "/admin/permissions/users"
  );

  return response.data;
}

export async function getPermissions(type, id) {
  const response = await api.get(
    `/admin/permissions/${type}/${id}`
  );

  return response.data;
}

export async function savePermission(type, id, permission) {
  const payload = {
    searchId: permission.searchId,
    canExecute: permission.canExecute,
    canExport: permission.canExecute && permission.canExport
  };

  if (type === "role") {
    payload.roleId = Number(id);
  } else {
    payload.userId = Number(id);
  }

  const response = await api.put(
    `/admin/permissions/${type}`,
    payload
  );

  return response.data;
}
