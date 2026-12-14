// Central API client for PRALAYA AI.
//
// VITE_API_BASE_URL sets the production backend URL, for example:
//   VITE_API_BASE_URL=https://pralaya-api.onrender.com
// When it is empty, requests go to the same origin (Vite dev proxy or the
// FastAPI server that also serves frontend/dist).

const RAW_BASE = (import.meta.env.VITE_API_BASE_URL || '').trim();
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, '');

export function apiUrl(path) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// fetch with a hard timeout and clear errors.
// Never returns HTML (for example a Vercel 404 page) as if it were data.
export async function apiFetch(path, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers = { Accept: 'application/json', ...(options.headers || {}) };

  try {
    const res = await fetch(apiUrl(path), {
      ...options,
      headers,
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new ApiError(`Backend returned HTTP ${res.status} for ${path}`, res.status);
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      throw new ApiError(
        `Backend returned a non-JSON response for ${path}. The API base URL is probably wrong.`
      );
    }

    return await res.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new ApiError(`Backend request timed out after ${timeoutMs / 1000}s: ${path}`);
    }
    if (err instanceof ApiError) throw err;
    throw new ApiError(`Cannot reach backend API at ${API_BASE_URL || window.location.origin}: ${err.message}`);
  } finally {
    clearTimeout(timer);
  }
}

export function apiErrorText(err) {
  if (!err) return null;
  return err.message || String(err);
}
