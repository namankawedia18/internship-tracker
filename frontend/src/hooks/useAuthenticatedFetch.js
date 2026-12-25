import { useAuth } from '@clerk/react'
import { useCallback } from 'react'
import { ApiError, apiRequest } from '../services/api'

/**
 * React hook returning an authenticated fetch helper backed by Clerk's
 * current session token. Tokens are fetched on demand and never persisted.
 */
export function useAuthenticatedFetch() {
  const { isLoaded, isSignedIn, getToken } = useAuth()

  const request = useCallback(
    async (endpoint, options = {}) => {
      if (!isLoaded) {
        throw new ApiError('Authentication state is still loading.', {
          status: 0,
          code: 'AUTH_LOADING',
        })
      }

      if (!isSignedIn) {
        throw new ApiError('You must be signed in to access this resource.', {
          status: 401,
          code: 'UNAUTHORIZED',
        })
      }

      const token = await getToken()

      if (options.signal?.aborted) {
        throw new DOMException('Request aborted', 'AbortError')
      }

      if (!token) {
        throw new ApiError(
          'No active session token found. Please sign in again.',
          { status: 401, code: 'MISSING_TOKEN' },
        )
      }

      return apiRequest(endpoint, {
        ...options,
        token,
      })
    },
    [isLoaded, isSignedIn, getToken],
  )

  return {
    isAuthLoaded: isLoaded,
    isSignedIn,
    request,
  }
}
