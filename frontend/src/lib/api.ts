const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000/api';

async function apiFetch(path: string, options: RequestInit = {}) {
  const token = localStorage.getItem('auth-token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const text = await res.text();
  try {
    const data = text ? JSON.parse(text) : null;
    if (!res.ok) throw data || new Error(res.statusText);
    return data;
  } catch (err) {
    throw err;
  }
}

export { apiFetch, API_BASE };
