import { UserButton, useAuth } from '@clerk/react'
import { Link, useLocation } from 'react-router-dom'
import BrandLogo from './BrandLogo'

export default function Navbar() {
  const { isLoaded, isSignedIn } = useAuth()
  const { pathname } = useLocation()
  const isDashboard = pathname.startsWith('/dashboard')

  return (
    <header className="border-b border-slate-200 bg-white">
      <div
        className={`mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8 ${
          isDashboard ? 'max-w-[1536px]' : 'max-w-6xl'
        }`}
      >
        <BrandLogo to={isDashboard ? '/dashboard' : '/'} />

        <nav className="flex items-center gap-3">
          {!isLoaded ? (
            <div
              className="h-9 w-24 animate-pulse rounded-lg bg-slate-100"
              aria-hidden="true"
            />
          ) : isSignedIn ? (
            <>
              {!isDashboard && (
                <Link
                  to="/dashboard"
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  Dashboard
                </Link>
              )}
              <UserButton />
            </>
          ) : (
            <>
              <Link
                to="/sign-in"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                Sign In
              </Link>
              <Link
                to="/sign-in"
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-indigo-700"
              >
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
