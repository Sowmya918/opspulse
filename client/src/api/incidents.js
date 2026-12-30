const base = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${base}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers } });
  } catch {
    throw new Error('Could not reach the OpsPulse API. Check that the server is running.');
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || 'Request failed');
  return payload;
}

export const getIncidents = (filters = {}) => {
  const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
  return request(`/incidents${params.size ? `?${params}` : ''}`);
};
export const getStats = () => request('/incidents/stats');
export const createIncident = (data) => request('/incidents', { method: 'POST', body: JSON.stringify(data) });
export const updateIncident = (id, data) => request(`/incidents/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
export const deleteIncident = (id) => request(`/incidents/${id}`, { method: 'DELETE' });
