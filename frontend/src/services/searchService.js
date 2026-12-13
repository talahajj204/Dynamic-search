import api from "./api";

export async function getSearches() {
  const response = await api.get("/search");
  return response.data;
}

export async function getSearchConfiguration(searchId) {
  const response = await api.get(
    `/search/${searchId}/configuration`
  );

  return response.data;
}

export async function executeSearch(searchId, parameters) {
  const response = await api.post(
    `/search/${searchId}/execute`,
    { parameters }
  );

  return response.data;
}

export async function getLookupOptions(lookupId) {
  const response = await api.get(
    `/lookups/${lookupId}`
  );

  return response.data;
}
