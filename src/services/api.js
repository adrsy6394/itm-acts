const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

let refreshPromise = null;

export async function tryRefreshToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiRequest(endpoint, options = {}, _retried = false) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (
    response.status === 401 &&
    !_retried &&
    endpoint !== '/auth/login' &&
    endpoint !== '/auth/refresh'
  ) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      return apiRequest(endpoint, options, true);
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }

  return response.json();
}
