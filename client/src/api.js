// Every call to the backend lives here, so components never deal with fetch.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(BASE + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?');
  }
  if (res.status === 204) return null; // delete returns no body
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const getApplications = (filters) =>
  request(`/applications?${new URLSearchParams(filters)}`);
export const getStats = () => request('/applications/stats');
export const createApplication = (data) =>
  request('/applications', { method: 'POST', body: JSON.stringify(data) });
export const updateApplication = (id, data) =>
  request(`/applications/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
export const deleteApplication = (id) => request(`/applications/${id}`, { method: 'DELETE' });
