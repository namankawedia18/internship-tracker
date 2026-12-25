import { UserButton, useUser } from '@clerk/react'
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  RefreshCw,
  Server,
  UserCheck,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import BrandLogo from '../components/BrandLogo'
import LoadingSpinner from '../components/LoadingSpinner'
import { useAuthenticatedFetch } from '../hooks/useAuthenticatedFetch'
import { ApiError } from '../services/api'

export default function DashboardPage() {
  const { isLoaded, user } = useUser()
  const { isAuthLoaded, isSignedIn, request } = useAuthenticatedFetch()
  const [retryCount, setRetryCount] = useState(0)
  const [backendState, setBackendState] = useState({
    status: 'loading',
    data: null,
    error: null,
  })

  useEffect(() => {
    if (!isLoaded || !isAuthLoaded || !isSignedIn) {
      return undefined
    }

    const controller = new AbortController()

    async function verifyBackendAuth() {
      setBackendState({
        status: 'loading',
        data: null,
        error: null,
      })

      try {
        const data = await request('/test-auth', {
          signal: controller.signal,
        })

        if (controller.signal.aborted) {
          return
        }

        if (!data || typeof data.id === 'undefined') {
          setBackendState({
            status: 'error',
            data: null,
            error: 'Received an unexpected response from the backend.',
          })
          return
        }

        setBackendState({
          status: 'connected',
          data,
          error: null,
        })
      } catch (error) {
        if (error?.name === 'AbortError' || controller.signal.aborted) {
          return
        }

        setBackendState({
          status: 'error',
          data: null,
          error:
            error instanceof ApiError
              ? error.message
              : 'An unexpected error occurred while connecting to the backend.',
        })
      }
    }

    verifyBackendAuth()

    return () => {
      controller.abort()
    }
  }, [isLoaded, isAuthLoaded, isSignedIn, request, retryCount])

  if (!isLoaded || !isAuthLoaded) {
    return <LoadingSpinner label="Loading your dashboard..." />
  }

  const displayName =
    user?.fullName || user?.firstName || user?.username || 'there'
  const emailAddress =
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddresses?.[0]?.emailAddress ||
    'No email address found'

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo to="/dashboard" />
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-600 sm:inline">
              {displayName}
            </span>
            <UserButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-xs">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <UserCheck className="h-5 w-5" aria-hidden="true" />
            </div>

            <div>
              <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                Authenticated Session
              </span>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                Welcome, {displayName}
              </h1>
              <p className="mt-2 inline-flex items-center gap-2 text-sm text-slate-600">
                <Mail className="h-4 w-4 text-slate-400" aria-hidden="true" />
                <span>{emailAddress}</span>
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-medium text-slate-800">
              Dashboard Placeholder
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Your Clerk authentication flow is active. Internship application
              tracking will be added here next.
            </p>
          </div>

          <section
            aria-label="Backend connection status"
            className="mt-6 rounded-lg border border-slate-200 bg-white p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Server className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Backend Connection
                </h2>
              </div>

              {backendState.status === 'loading' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin text-indigo-600"
                    aria-hidden="true"
                  />
                  Connecting...
                </span>
              )}

              {backendState.status === 'connected' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Connected
                </span>
              )}

              {backendState.status === 'error' && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Disconnected
                </span>
              )}
            </div>

            {backendState.status === 'connected' && backendState.data && (
              <dl className="mt-4 grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Database User ID
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {backendState.data.id}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Name (FastAPI)
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900">
                    {backendState.data.name ?? 'Not provided'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Email (FastAPI)
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900 break-all">
                    {backendState.data.email}
                  </dd>
                </div>
              </dl>
            )}

            {backendState.status === 'error' && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <p className="text-sm text-red-700">{backendState.error}</p>
                <button
                  type="button"
                  onClick={() => setRetryCount((count) => count + 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
