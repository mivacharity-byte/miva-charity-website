const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest(endpoint, options = {}) {
  const token = sessionStorage.getItem('miva_access_token');
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;
  const isUrlEncoded = options.body instanceof URLSearchParams;

  if (options.body && !isFormData && !isUrlEncoded && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (error) {
    throw new ApiError('Unable to connect to the MIVA API. Check your connection and API deployment.', 0, error);
  }

  if (response.status === 204) return null;

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => '');

  if (!response.ok) {
    const message = typeof data === 'object' && data?.detail
      ? (Array.isArray(data.detail) ? data.detail.map((item) => item.msg).join(', ') : data.detail)
      : `Request failed (${response.status})`;

    if (response.status === 401 && token) {
      sessionStorage.removeItem('miva_access_token');
      window.dispatchEvent(new CustomEvent('miva:unauthorized'));
    }
    throw new ApiError(message, response.status, data);
  }

  return data;
}
