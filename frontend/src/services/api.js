/**
 * Centralized API Client for SUN X ENERGY SOLUTIONS Invoice System
 */

const TOKEN_STORAGE_KEY = 'sunx_auth_token';

export const getAuthToken = () => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch (e) {
    return '';
  }
};

export const setAuthToken = (token) => {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  } catch (e) {
    // Ignore storage errors
  }
};

export const clearAuthToken = () => {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch (e) {
    // Ignore storage errors
  }
};

export const resolveApiBase = () => {
  let url = (import.meta.env.VITE_API_URL || '').trim();

  if (!url) {
    if (import.meta.env.DEV) {
      return '/api';
    }
    console.warn(
      '[Invoice API Warning] VITE_API_URL is not set. Requests will target current origin /api.'
    );
    return '/api';
  }

  url = url.replace(/\/+$/, '');

  if (url.endsWith('/api/invoices') || url.endsWith('/api/vouchers')) {
    return url.slice(0, url.lastIndexOf('/'));
  }
  if (url.endsWith('/invoices') || url.endsWith('/vouchers')) {
    const withoutResource = url.slice(0, url.lastIndexOf('/'));
    return withoutResource.endsWith('/api') ? withoutResource : `${withoutResource}/api`;
  }

  if (!url.endsWith('/api')) {
    url = `${url}/api`;
  }

  return url;
};

export const safeApiRequest = async (endpoint, options = {}) => {
  const base = resolveApiBase();
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = endpoint.startsWith('http') ? endpoint : `${base}${cleanEndpoint}`;

  const token = getAuthToken();
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

  let res;
  try {
    res = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...authHeader,
        ...(options.headers || {})
      }
    });
  } catch (networkError) {
    console.error(`[Invoice Network Error] Failed to connect to API at: ${url}`, networkError);
    const err = new Error(
      'Unable to connect to the invoice server. Please ensure the backend service is running.'
    );
    err.isNetworkError = true;
    err.originalError = networkError;
    throw err;
  }

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  let data = null;
  let textBody = '';

  if (isJson) {
    try {
      data = await res.json();
    } catch (parseErr) {
      data = null;
    }
  } else {
    textBody = await res.text();
  }

  if (!res.ok) {
    let errorMessage = '';

    if (data && (data.message || data.error || (Array.isArray(data.errors) && data.errors.join(', ')))) {
      errorMessage = data.message || data.error || data.errors.join(', ');
    } else if (res.status === 404) {
      if (!isJson && textBody.includes('The page')) {
        errorMessage = `API route not found (404). Verify VITE_API_URL configuration.`;
      } else {
        errorMessage = `API endpoint not found: ${cleanEndpoint} (HTTP 404).`;
      }
    } else if (res.status === 502 || res.status === 503) {
      errorMessage = `Backend service is temporarily unavailable (HTTP ${res.status}).`;
    } else {
      errorMessage = `Server request failed (HTTP ${res.status}): ${res.statusText || 'Unknown error'}`;
    }

    const isLoginAttempt = cleanEndpoint === '/auth/login';
    if (!isLoginAttempt && (res.status === 401 || (res.status === 403 && data?.code === 'USER_BLOCKED'))) {
      clearAuthToken();
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth:unauthorized', { detail: { message: errorMessage } }));
      }
    }

    const err = new Error(errorMessage);
    err.status = res.status;
    err.code = data?.code;
    err.isHtmlResponse = !isJson;
    err.data = data;
    throw err;
  }

  return data;
};

// Auth APIs
export const loginUser = async (username, password) => {
  const data = await safeApiRequest('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
  if (data?.token) {
    setAuthToken(data.token);
  }
  return data;
};

export const fetchCurrentUser = async () => {
  const data = await safeApiRequest('/auth/me');
  return data?.user;
};

export const changePassword = async (currentPassword, newPassword) => {
  return safeApiRequest('/auth/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ currentPassword, newPassword })
  });
};

// Superadmin User Management APIs
export const getUsers = async (search = '') => {
  const qs = search ? `?search=${encodeURIComponent(search)}` : '';
  return safeApiRequest(`/users${qs}`);
};

export const createUser = async (userData) => {
  return safeApiRequest('/users', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
};

export const updateUser = async (id, userData) => {
  return safeApiRequest(`/users/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  });
};

export const toggleBlockUser = async (id, isBlocked) => {
  return safeApiRequest(`/users/${id}/block`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isBlocked })
  });
};

export const deleteUser = async (id) => {
  return safeApiRequest(`/users/${id}`, {
    method: 'DELETE'
  });
};

// Invoice APIs
export const checkApiHealth = async () => {
  try {
    const data = await safeApiRequest('/health');
    return { ok: true, status: 200, data };
  } catch (error) {
    return { ok: false, status: error.status || 0, error: error.message };
  }
};

export const fetchNextInvoiceNumber = async () => {
  const data = await safeApiRequest('/invoices/next-number');
  if (!data || !(data.invoiceNumber || data.voucherNumber)) {
    throw new Error('Server returned an empty invoice number');
  }
  return data.invoiceNumber || data.voucherNumber;
};

export const createInvoice = async (invoiceData) => {
  return safeApiRequest('/invoices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(invoiceData)
  });
};

export const updateInvoice = async (id, invoiceData) => {
  return safeApiRequest(`/invoices/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(invoiceData)
  });
};

export const getInvoices = async (params = {}) => {
  const query = new URLSearchParams();
  if (params.search) query.append('search', params.search);
  if (params.date) query.append('date', params.date);
  if (params.startDate) query.append('startDate', params.startDate);
  if (params.endDate) query.append('endDate', params.endDate);
  if (params.page) query.append('page', params.page);

  const qs = query.toString();
  const endpoint = qs ? `/invoices?${qs}` : '/invoices';
  return safeApiRequest(endpoint);
};

export const getInvoiceById = async (id) => {
  const data = await safeApiRequest(`/invoices/${id}`);
  return data.data;
};

export const deleteInvoice = async (id) => {
  return safeApiRequest(`/invoices/${id}`, {
    method: 'DELETE'
  });
};

// Catalog Item APIs
export const getCatalogItems = async (search = '') => {
  const qs = search ? `?search=${encodeURIComponent(search)}` : '';
  return safeApiRequest(`/items${qs}`);
};

export const createCatalogItem = async (itemData) => {
  return safeApiRequest('/items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(itemData)
  });
};

export const updateCatalogItem = async (id, itemData) => {
  return safeApiRequest(`/items/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(itemData)
  });
};

export const deleteCatalogItem = async (id) => {
  return safeApiRequest(`/items/${id}`, {
    method: 'DELETE'
  });
};

// Settings APIs
export const getPublicBranding = async () => {
  return safeApiRequest('/settings/public');
};

export const getSettings = async () => {
  return safeApiRequest('/settings');
};

export const updateSettings = async (settingsData) => {
  return safeApiRequest('/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(settingsData)
  });
};

export const resetSettings = async () => {
  return safeApiRequest('/settings/reset', {
    method: 'POST'
  });
};
