import { Loader2 } from 'lucide-react'

export default function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-slate-600">
      <Loader2
        className="h-7 w-7 animate-spin text-indigo-600"
        aria-hidden="true"
      />
      <p className="mt-3 text-sm font-medium">{label}</p>
    </div>
  )
}
