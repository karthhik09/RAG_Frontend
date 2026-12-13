const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export function routeForHttpError(status) {
  const route = (status === 401 || status === 403 || status === 404)
    ? `/${status}`
    : status >= 500
      ? '/500'
      : null;

  if (route && status === 401) {
    ['token', 'email', 'name', 'userId'].forEach((key) => localStorage.removeItem(key));
  }

  if (route && window.location.pathname !== route) {
    window.location.assign(route);
  }

  return Boolean(route);
}

function getRequestErrorMessage(response, data) {
  if (response.status >= 500) {
    return response.status === 503
      ? 'The service is temporarily unavailable. Please try again in a moment.'
      : 'Something went wrong on our end. Please try again.';
  }

  return data.message || data.detail || data.title || data.error ||
    `Request failed (${response.status}). Please try again.`;
}

export async function postAuth(endpoint, payload) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/auth/${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch {
    throw new Error('Unable to connect to the server. Please ensure the backend is running and try again.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // Keep the user on the login/signup form so errors display inline rather than kicking them to full-screen error routes.
    const message = response.status >= 500
      ? getRequestErrorMessage(response, data)
      : data.message || data.detail || (
        response.status === 401
          ? 'Incorrect email or password.'
          : response.status === 403
            ? 'Access denied (403). Please check your account permissions or server status.'
            : response.status === 409
              ? 'An account with this email already exists.'
              : `Request failed (${response.status}). Please try again.`
      );
    throw new Error(message);
  }

  if (!data.token) {
    throw new Error('The server response did not include an authentication token.');
  }

  return data;
}

export async function apiRequest(path, options = {}) {
  const { headers = {}, skipHttpErrorRouting = false, ...fetchOptions } = options;
  const requestHeaders = new Headers(headers);
  const token = localStorage.getItem('token');

  if (token) requestHeaders.set('Authorization', `Bearer ${token}`);
  if (
    fetchOptions.body &&
    !(typeof FormData !== 'undefined' && fetchOptions.body instanceof FormData) &&
    !requestHeaders.has('Content-Type')
  ) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...fetchOptions,
      headers: requestHeaders
    });
  } catch {
    throw new Error('Unable to connect to the server. Please ensure the backend is running and try again.');
  }

  const contentType = response.headers.get('content-type') || '';
  const responseText = await response.text().catch(() => '');
  let data = {};
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      if (!contentType.includes('text/html') && !responseText.trimStart().startsWith('<')) {
        data = { message: responseText.trim() };
      }
    }
  }

  if (!response.ok) {
    if (!skipHttpErrorRouting) {
      routeForHttpError(response.status);
    }
    const error = new Error(getRequestErrorMessage(response, data));
    error.status = response.status;
    throw error;
  }

  return data;
}

export function clearStoredChatState() {
  try {
    localStorage.removeItem('doclens_active_document');
    localStorage.removeItem('lastChattedSessionId');
  } catch {
    // Ignore storage access errors
  }

  try {
    sessionStorage.removeItem('doclens_active_session_id');
    for (let i = sessionStorage.length - 1; i >= 0; i -= 1) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith('doclens_draft_')) {
        sessionStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage access errors
  }
}

export function formatDisplayName(value) {
  if (!value || typeof value !== 'string') return '';
  return value
    .trim()
    .replace(/[._-]+/g, ' ')
    .split(/\s+/)
    .map((word) => word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : '')
    .filter(Boolean)
    .join(' ');
}
