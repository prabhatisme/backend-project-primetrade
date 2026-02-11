const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5002/api/v1';

const parseResponse = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const firstDetail = Array.isArray(data.details) ? data.details[0] : null;
    const detailMessage =
      firstDetail?.msg && firstDetail?.path
        ? `${firstDetail.msg} (${firstDetail.path})`
        : firstDetail?.msg;

    throw new Error(detailMessage || data.message || 'Request failed');
  }
  return data;
};

export const apiRequest = async (path, options = {}, token) => {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });

  return parseResponse(response);
};
