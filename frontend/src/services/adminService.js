import api from "./api";

export async function getAdminSearches() {
  const response = await api.get("/admin/search");
  return response.data;
}

export async function getAdminSearch(id) {
  const response = await api.get(`/admin/search/${id}`);
  return response.data;
}

export async function getProcedures() {
  const response = await api.get("/admin/procedures");
  return response.data;
}

export async function importParameters(procedureName) {
  const response = await api.get(
    "/admin/procedures/configuration",
    { params: { procedureName } }
  );

  return response.data;
}

export async function createSearch(data) {
  const response = await api.post("/admin/search", data);
  return response.data;
}

export async function updateSearch(id, data) {
  const response = await api.put(`/admin/search/${id}`, data);
  return response.data;
}

export async function testSearch(id, parameters) {
  const response = await api.post(
    `/admin/search/${id}/test`,
    { parameters }
  );

  return response.data;
}

export async function publishSearch(id, parameters) {
  const response = await api.post(
    `/admin/search/${id}/publish`,
    { parameters }
  );

  return response.data;
}

export async function deactivateSearch(id) {
  const response = await api.patch(
    `/admin/search/${id}/deactivate`
  );

  return response.data;
}
