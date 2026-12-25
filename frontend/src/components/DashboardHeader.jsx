import { Plus } from 'lucide-react'

export default function DashboardHeader({ onAddClick }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          My Applications
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Track internship applications, monitor progress, and keep key details organized.
        </p>
      </div>

      <button
        type="button"
        onClick={onAddClick}
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>Add Application</span>
      </button>
    </div>
  )
}
