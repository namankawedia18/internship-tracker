const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
)
  .trim()
  .replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN_ERROR', detail = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.detail = detail
  }
}

function buildUrl(endpoint) {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  return `${API_BASE_URL}${path}`
}

async function parseResponseBody(response) {
  if (response.status === 204) {
    return null
  }

  const text = await response.text()
  if (!text) {
    return null
  }

  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function createHttpError(status, payload) {
  const detail =
    payload && typeof payload === 'object' && typeof payload.detail === 'string'
      ? payload.detail
      : null

  if (status === 401) {
    return new ApiError(
      detail || 'Unauthorized. Please sign in again to continue.',
      { status, code: 'UNAUTHORIZED', detail },
    )
  }

  if (status === 403) {
    return new ApiError(
      detail || 'Access forbidden. A verified email address is required.',
      { status, code: 'FORBIDDEN', detail },
    )
  }

  return new ApiError(
    detail || `Unexpected server error (HTTP ${status}).`,
    { status, code: 'SERVER_ERROR', detail },
  )
}

/**
 * Execute an authenticated HTTP request against the FastAPI backend.
 * Callers must pass a fresh session JWT obtained per request.
 */
export async function apiRequest(
  endpoint,
  { token, method = 'GET', body, headers = {}, signal } = {},
) {
  if (!token) {
    throw new ApiError(
      'Missing session token. Please sign in again.',
      { status: 401, code: 'MISSING_TOKEN' },
    )
  }

  const requestHeaders = {
    Authorization: `Bearer ${token}`,
    ...headers,
  }

  let serializedBody = body
  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders['Content-Type'] =
      requestHeaders['Content-Type'] || 'application/json'
    serializedBody = typeof body === 'string' ? body : JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(buildUrl(endpoint), {
      method,
      headers: requestHeaders,
      body: serializedBody,
      signal,
    })
  } catch (error) {
    if (error?.name === 'AbortError') {
      throw error
    }

    throw new ApiError(
      'Unable to reach the backend server. Ensure FastAPI is running.',
      { status: 0, code: 'BACKEND_UNAVAILABLE' },
    )
  }

  const payload = await parseResponseBody(response)

  if (!response.ok) {
    throw createHttpError(response.status, payload)
  }

  return payload
}
