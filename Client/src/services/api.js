const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const API_BASE_URL = rawApiUrl.replace(/\/+$/, '');

/**
 * Calls GET /api/health on the Express backend and returns parsed JSON.
 */
export async function getHealthStatus(signal) {
  const response = await fetch(`${API_BASE_URL}/health`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  let payload;
  try {
    payload = await response.json();
  } catch {
    throw new Error(`Invalid JSON response from server (HTTP ${response.status})`);
  }

  if (!response.ok) {
    throw new Error(payload?.message || `Health check failed (HTTP ${response.status})`);
  }

  return payload;
}
