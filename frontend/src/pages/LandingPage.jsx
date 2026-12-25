import { useAuth } from '@clerk/react'
import { ArrowRight, CheckCircle2, ClipboardList, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

const highlights = [
  {
    icon: ClipboardList,
    title: 'Centralized Pipeline',
    description:
      'Keep every company, role, stipend, and job link organized in one structured workspace.',
  },
  {
    icon: CheckCircle2,
    title: 'Clear Progress Stages',
    description:
      'Track where every internship application stands without digging through spreadsheets.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by Default',
    description:
      'Sign in securely with your account so your application history stays synced and yours.',
  },
]

export default function LandingPage() {
  const { isLoaded, isSignedIn } = useAuth()
  const primaryDestination = isLoaded && isSignedIn ? '/dashboard' : '/sign-in'

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
              Internship Application Tracker
            </span>

            <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Track applications. Stay organized. Get hired.
            </h1>

            <p className="mt-6 text-base leading-relaxed text-slate-600 sm:text-lg">
              ApplyFlow gives you a calm, focused workspace to manage every
              internship you apply to—from first submission to final offer.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to={primaryDestination}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 sm:w-auto"
              >
                Get Started
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                to={primaryDestination}
                className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 hover:text-slate-900 sm:w-auto"
              >
                Sign In
              </Link>
            </div>
          </div>

          <div className="mt-20 grid gap-6 sm:grid-cols-3">
            {highlights.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-base font-semibold text-slate-900">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6 text-xs text-slate-500 sm:px-6 lg:px-8">
          <span>ApplyFlow</span>
          <span>Built for focused internship tracking</span>
        </div>
      </footer>
    </div>
  )
}
