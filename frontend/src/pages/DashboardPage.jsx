import { UserButton, useUser } from '@clerk/react'
import { Mail, UserCheck } from 'lucide-react'
import BrandLogo from '../components/BrandLogo'
import LoadingSpinner from '../components/LoadingSpinner'

export default function DashboardPage() {
  const { isLoaded, user } = useUser()

  if (!isLoaded) {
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
              tracking and API integration will be added here next.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
