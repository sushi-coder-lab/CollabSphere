const API_BASE = (() => {
  const configured = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL
    ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '')
    : '';

  return configured || '/api';
})();

export const getAuthToken = () => {
  return localStorage.getItem('collabsphere_token');
};

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('collabsphere_token', token);
  } else {
    localStorage.removeItem('collabsphere_token');
  }
};

export async function request(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = { ...options.headers };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // If body is NOT FormData, set application/json
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    if (typeof options.body === 'object') {
      options.body = JSON.stringify(options.body);
    }
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;

  try {
    const res = await fetch(url, {
      ...options,
      headers,
      credentials: 'include'
    });

    const isJson = res.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await res.json() : await res.text();

    if (!res.ok) {
      const errorMessage = data?.message || (typeof data === 'string' ? data : `Request failed with status ${res.status}`);
      const error = new Error(errorMessage);
      error.status = res.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      const networkError = new Error('Backend server is not reachable. Please start the API server and check your configured API URL.');
      networkError.status = 503;
      networkError.data = { message: networkError.message };
      throw networkError;
    }

    if (error.status === 401) {
      console.warn('[API] 401 Unauthorized response from', endpoint);
    }
    throw error;
  }
}

export default {
  get: (endpoint, options = {}) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'POST', body }),
  put: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'PUT', body }),
  patch: (endpoint, body, options = {}) => request(endpoint, { ...options, method: 'PATCH', body }),
  delete: (endpoint, options = {}) => request(endpoint, { ...options, method: 'DELETE' })
};
