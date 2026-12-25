import { ExternalLink, Pencil, Trash2 } from 'lucide-react'
import StatusBadge from './StatusBadge'

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

function formatStipend(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) {
    return '—'
  }
  return currencyFormatter.format(amount)
}

function formatDate(dateString) {
  if (!dateString) {
    return '—'
  }
  const parsed = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) {
    return dateString
  }
  return dateFormatter.format(parsed)
}

export default function ApplicationsTable({
  applications,
  onEditClick,
  onDeleteClick,
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      {/* Desktop & tablet table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <th
                scope="col"
                className="w-[24%] min-w-[160px] py-3 pr-3 pl-5 whitespace-nowrap"
              >
                Company Name
              </th>
              <th
                scope="col"
                className="w-[32%] min-w-[200px] px-3 py-3 whitespace-nowrap"
              >
                Role
              </th>
              <th
                scope="col"
                className="w-px px-3 py-3 whitespace-nowrap"
              >
                Monthly Stipend
              </th>
              <th
                scope="col"
                className="w-px px-3 py-3 whitespace-nowrap"
              >
                Application Date
              </th>
              <th
                scope="col"
                className="w-px px-3 py-3 whitespace-nowrap"
              >
                Status
              </th>
              <th
                scope="col"
                className="w-px px-3 py-3 text-center whitespace-nowrap"
              >
                Job Link
              </th>
              <th
                scope="col"
                className="w-px py-3 pr-5 pl-3 text-right whitespace-nowrap"
              >
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {applications.map((app) => (
              <tr
                key={app.id}
                className="transition-colors hover:bg-slate-50/90"
              >
                <td className="py-2.5 pr-3 pl-5 align-middle font-medium text-slate-900">
                  <div
                    className="line-clamp-2 leading-snug break-words"
                    title={app.company_name}
                  >
                    {app.company_name}
                  </div>
                </td>

                <td className="px-3 py-2.5 align-middle text-slate-600">
                  <div
                    className="line-clamp-2 leading-snug break-words"
                    title={app.role}
                  >
                    {app.role}
                  </div>
                </td>

                <td className="px-3 py-2.5 align-middle font-medium whitespace-nowrap text-slate-900 tabular-nums">
                  {formatStipend(app.stipend)}
                </td>

                <td className="px-3 py-2.5 align-middle whitespace-nowrap text-slate-600">
                  {formatDate(app.application_date)}
                </td>

                <td className="px-3 py-2.5 align-middle whitespace-nowrap">
                  <StatusBadge status={app.status} />
                </td>

                <td className="px-3 py-2.5 text-center align-middle whitespace-nowrap">
                  <a
                    href={app.job_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open job posting for ${app.company_name}`}
                    title={app.job_link}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </td>

                <td className="py-2.5 pr-5 pl-3 text-right align-middle whitespace-nowrap">
                  <div className="inline-flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onEditClick(app)}
                      aria-label={`Edit ${app.company_name} application`}
                      title="Edit application"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-indigo-600"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteClick(app)}
                      aria-label={`Delete ${app.company_name} application`}
                      title="Delete application"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-rose-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      <ul className="divide-y divide-slate-200 md:hidden">
        {applications.map((app) => (
          <li key={app.id} className="p-4 transition-colors hover:bg-slate-50/70">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p
                  className="line-clamp-2 text-sm font-semibold text-slate-900"
                  title={app.company_name}
                >
                  {app.company_name}
                </p>
                <p
                  className="mt-0.5 line-clamp-2 text-sm text-slate-600"
                  title={app.role}
                >
                  {app.role}
                </p>
              </div>
              <StatusBadge status={app.status} />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatStipend(app.stipend)}/mo
              </span>
              <span>Applied {formatDate(app.application_date)}</span>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
              <a
                href={app.job_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Job Posting</span>
              </a>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEditClick(app)}
                  aria-label={`Edit ${app.company_name} application`}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteClick(app)}
                  aria-label={`Delete ${app.company_name} application`}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-rose-50 hover:text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
