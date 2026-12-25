import { AlertCircle, CheckCircle2, X } from 'lucide-react'

export default function Notification({ type = 'success', message, onDismiss }) {
  if (!message) {
    return null
  }

  const isError = type === 'error'

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-xs ${
        isError
          ? 'border-rose-200 bg-rose-50 text-rose-900'
          : 'border-emerald-200 bg-emerald-50 text-emerald-900'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isError ? (
          <AlertCircle
            className="h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
        ) : (
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
        )}
        <span>{message}</span>
      </div>

      {onDismiss ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className={`rounded-md p-1 transition-colors ${
            isError
              ? 'text-rose-700 hover:bg-rose-100'
              : 'text-emerald-700 hover:bg-emerald-100'
          }`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}
