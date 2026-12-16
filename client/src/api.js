const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

export const getSession = () => {
  try { return JSON.parse(localStorage.getItem('session')); } catch { return null; }
};

export async function api(path, { method = 'GET', body } = {}) {
  const token = getSession()?.token;
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Cannot reach the server. Check that the API is running.');
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    localStorage.removeItem('session');
    window.location.assign('/');
  }
  if (!res.ok) throw new Error(data.message ?? 'Request failed');
  return data;
}

export const formatHour = (h) => `${String(h).padStart(2, '0')}:00`;
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
