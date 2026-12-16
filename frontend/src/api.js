const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, errors = [] } = {}) {
    super(message);
    this.status = status;
    this.errors = errors; // [{ field, message }]
  }
}

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?');
  }

  let body = null;
  try {
    body = await res.json();
  } catch {
    /* non-JSON response */
  }

  if (!res.ok || !body || body.success === false) {
    throw new ApiError((body && body.message) || `Request failed (${res.status})`, {
      status: res.status,
      errors: (body && body.errors) || [],
    });
  }
  return body.data;
}

const json = (method, payload) => ({ method, body: JSON.stringify(payload) });

export const listEngineers = () => request('/engineers');
export const createEngineer = (payload) => request('/engineers', json('POST', payload));
export const deleteEngineer = (id) => request(`/engineers/${id}`, { method: 'DELETE' });
export const toggleTask = (id, taskId) =>
  request(`/engineers/${id}/tasks/${taskId}`, { method: 'PATCH' });
export const addTask = (id, payload) => request(`/engineers/${id}/tasks`, json('POST', payload));
export const deleteTask = (id, taskId) =>
  request(`/engineers/${id}/tasks/${taskId}`, { method: 'DELETE' });
