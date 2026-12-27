/**
 * Helpers for safely parsing fetch API responses and formatting
 * user-friendly error messages when the server returns HTML or non-JSON.
 */

export function getHttpErrorMessage(status) {
  switch (status) {
    case 400:
      return 'Invalid request. Please check your input and try again.';
    case 401:
      return 'Invalid credentials or session expired. Please sign in again.';
    case 403:
      return 'You do not have permission to perform this action.';
    case 404:
      return 'The requested service was not found. Please try again later.';
    case 413:
      return 'File is too large to upload. Please choose a smaller file.';
    case 429:
      return 'Too many requests. Please wait a moment and try again.';
    case 500:
      return 'Server error occurred. Please try again later.';
    case 502:
    case 503:
    case 504:
      return 'Server is temporarily unavailable. Please try again shortly.';
    default:
      return status >= 400
        ? `Request failed (${status}). Please try again.`
        : 'Server returned an unexpected response. Please try again.';
  }
}

export async function parseApiResponse(response) {
  const contentType = response.headers?.get('content-type') || '';
  const rawText = await response.text();
  const trimmed = rawText.trim();

  if (!trimmed) {
    if (!response.ok) {
      throw new Error(getHttpErrorMessage(response.status));
    }
    return { success: true };
  }

  const looksLikeJson =
    contentType.includes('application/json') ||
    trimmed.startsWith('{') ||
    trimmed.startsWith('[');

  if (looksLikeJson) {
    try {
      return JSON.parse(trimmed);
    } catch {
      // Fall through to friendly error below if body is malformed JSON
    }
  }

  // Non-JSON body (e.g., Nginx 502/413/404 HTML page or SPA index.html fallback)
  throw new Error(getHttpErrorMessage(response.status));
}

export function formatFetchError(error, fallback = 'An unexpected error occurred. Please try again.') {
  if (!error) return fallback;
  if (error.name === 'TypeError' && /failed to fetch|networkerror|load failed/i.test(error.message || '')) {
    return 'Unable to connect to the server. Please check your internet connection.';
  }
  if (error.name === 'SyntaxError') {
    return 'Server returned an unexpected response. Please try again.';
  }
  if (typeof error === 'string') return error;
  if (error.message) return error.message;
  return fallback;
}
