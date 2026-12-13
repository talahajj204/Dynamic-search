import api from "./api";

export async function exportSearch(
  searchId,
  parameters,
  format
) {
  if (!["csv", "excel"].includes(format)) {
    throw new Error("Unsupported export format.");
  }

  const response = await api.post(
    `/search/${searchId}/export/${format}`,
    { parameters },
    { responseType: "blob" }
  );

  const extension = format === "excel" ? "xlsx" : "csv";

  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");

  link.href = url;
  link.download = `search-${searchId}-${Date.now()}.${extension}`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
