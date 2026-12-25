import { Briefcase } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function BrandLogo({ to = '/' }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-2.5 text-slate-900 transition-opacity hover:opacity-85"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
        <Briefcase className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="text-lg font-semibold tracking-tight">ApplyFlow</span>
    </Link>
  )
}
