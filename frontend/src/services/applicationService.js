/**
 * Service helpers for internship application CRUD endpoints.
 * All requests delegate authentication to the caller's authenticated request helper.
 */

export async function fetchApplications(
  request,
  { page = 1, limit = 10, status, company, sortBy, order } = {},
  { signal } = {},
) {
  const params = new URLSearchParams()

  if (page !== undefined && page !== null) {
    params.set('page', String(page))
  }
  if (limit !== undefined && limit !== null) {
    params.set('limit', String(limit))
  }
  if (status) {
    params.set('status', status)
  }
  if (company) {
    params.set('company', company)
  }
  if (sortBy) {
    params.set('sort_by', sortBy)
  }
  if (order) {
    params.set('order', order)
  }

  const queryString = params.toString()
  const endpoint = queryString
    ? `/applications?${queryString}`
    : '/applications'

  return request(endpoint, { method: 'GET', signal })
}

export async function createApplication(request, payload, { signal } = {}) {
  return request('/applications', {
    method: 'POST',
    body: payload,
    signal,
  })
}

export async function updateApplication(
  request,
  applicationId,
  payload,
  { signal } = {},
) {
  return request(`/applications/${applicationId}`, {
    method: 'PATCH',
    body: payload,
    signal,
  })
}

export async function deleteApplication(
  request,
  applicationId,
  { signal } = {},
) {
  return request(`/applications/${applicationId}`, {
    method: 'DELETE',
    signal,
  })
}
