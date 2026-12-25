import { Award, CalendarClock, Layers, Send, XCircle } from 'lucide-react'

const EMPTY_SUMMARY = {
  total: 0,
  applied: 0,
  interview: 0,
  offer: 0,
  rejected: 0,
}

export default function SummaryCards({ summary, isLoading = false }) {
  const counts = summary ?? EMPTY_SUMMARY

  const cards = [
    {
      label: 'Total Applications',
      count: counts.total,
      icon: Layers,
      accentBg: 'bg-indigo-50 text-indigo-600',
      borderAccent: 'border-t-indigo-500',
    },
    {
      label: 'Applied',
      count: counts.applied,
      icon: Send,
      accentBg: 'bg-sky-50 text-sky-600',
      borderAccent: 'border-t-sky-500',
    },
    {
      label: 'Interviews',
      count: counts.interview,
      icon: CalendarClock,
      accentBg: 'bg-amber-50 text-amber-600',
      borderAccent: 'border-t-amber-500',
    },
    {
      label: 'Offers',
      count: counts.offer,
      icon: Award,
      accentBg: 'bg-emerald-50 text-emerald-600',
      borderAccent: 'border-t-emerald-500',
    },
    {
      label: 'Rejected',
      count: counts.rejected,
      icon: XCircle,
      accentBg: 'bg-rose-50 text-rose-600',
      borderAccent: 'border-t-rose-500',
    },
  ]

  return (
    <section
      aria-label="Application summary"
      className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5"
    >
      {cards.map(({ label, count, icon: Icon, accentBg, borderAccent }) => (
        <div
          key={label}
          className={`rounded-xl border border-slate-200 border-t-2 ${borderAccent} bg-white p-4 shadow-xs`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">{label}</span>
            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${accentBg}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {isLoading ? (
              <span
                className="inline-block h-7 w-10 animate-pulse rounded bg-slate-100 align-middle"
                aria-hidden="true"
              />
            ) : (
              count
            )}
          </p>
        </div>
      ))}
    </section>
  )
}
