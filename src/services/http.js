import { API_URL } from '../config';

let authToken = null;
export const setAuthToken = (t) => { authToken = t; };

/** Wrapper do fetch usado quando USE_MOCK = false. */
export async function http(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Erro ao comunicar com o servidor.');
  return data;
}
