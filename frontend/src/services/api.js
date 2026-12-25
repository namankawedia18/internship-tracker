const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'
)
  .trim()
  .replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(
    message,
    { status = 0, code = 'UNKNOWN_ERROR', detail = null, fieldErrors = null } = {},
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.detail = detail
    this.fieldErrors = fieldErrors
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

function extractValidationErrors(detail) {
  if (!Array.isArray(detail)) {
    return null
  }

  const fieldErrors = {}
  const messages = []

  for (const item of detail) {
    if (!item || typeof item !== 'object') {
      continue
    }

    const msg = typeof item.msg === 'string' ? item.msg : 'Invalid value'
    const loc = Array.isArray(item.loc) ? item.loc : []
    const fieldName =
      loc.length > 0 && typeof loc[loc.length - 1] === 'string'
        ? loc[loc.length - 1]
        : null

    if (fieldName && !fieldErrors[fieldName]) {
      fieldErrors[fieldName] = msg
    }

    messages.push(fieldName ? `${fieldName}: ${msg}` : msg)
  }

  return {
    fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : null,
    summary:
      messages.length > 0
        ? messages.join(' ')
        : 'Please check the highlighted form fields.',
  }
}

function createHttpError(status, payload) {
  const rawDetail =
    payload && typeof payload === 'object' ? payload.detail : null
  const detail = typeof rawDetail === 'string' ? rawDetail : null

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

  if (status === 422) {
    const validation = extractValidationErrors(rawDetail)
    return new ApiError(
      validation?.summary ||
        detail ||
        'Validation failed. Please check your input.',
      {
        status,
        code: 'VALIDATION_ERROR',
        detail: rawDetail,
        fieldErrors: validation?.fieldErrors || null,
      },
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
