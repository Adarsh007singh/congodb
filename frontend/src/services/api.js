const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path) {
  const response = await fetch(`${API_URL}${path}`);
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(body.message || 'Request failed');
  }

  return body.data ?? body;
}

export const api = {
  people: () => request('/people'),
  roles: () => request('/roles'),
  overview: (personId) => request(`/overview/${encodeURIComponent(personId)}`),
  gap: (personId, role) => request(`/gap/${encodeURIComponent(personId)}?role=${encodeURIComponent(role)}`),
  paths: (personId, role) => request(`/paths/${encodeURIComponent(personId)}?role=${encodeURIComponent(role)}`),
  recommendations: (personId, role) => request(`/recommendations/${encodeURIComponent(personId)}?role=${encodeURIComponent(role)}`)
};
