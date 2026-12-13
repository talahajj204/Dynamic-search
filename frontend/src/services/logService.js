import api from "./api";

export async function getExecutionLogs(
  page = 1,
  pageSize = 20
) {
  const response = await api.get("/admin/logs", {
    params: { page, pageSize }
  });

  return response.data;
}
