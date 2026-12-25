import { ChevronLeft, ChevronRight } from 'lucide-react'

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50]

export default function Pagination({
  currentPage,
  pageSize,
  itemCountOnPage,
  totalItems = null,
  isLoading = false,
  onPageChange,
  onPageSizeChange,
}) {
  const hasKnownTotal = typeof totalItems === 'number'
  const totalPages = hasKnownTotal
    ? Math.max(1, Math.ceil(totalItems / pageSize))
    : null
  const hasNextPage = hasKnownTotal
    ? currentPage < totalPages
    : itemCountOnPage === pageSize

  const startItem =
    itemCountOnPage === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const endItem =
    itemCountOnPage === 0
      ? 0
      : (currentPage - 1) * pageSize + itemCountOnPage

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-start">
        <p className="text-xs text-slate-600">
          {itemCountOnPage === 0 ? (
            'Showing 0 applications'
          ) : hasKnownTotal ? (
            <>
              Showing{' '}
              <span className="font-semibold text-slate-900">
                {startItem}–{endItem}
              </span>{' '}
              of{' '}
              <span className="font-semibold text-slate-900">{totalItems}</span>{' '}
              applications
            </>
          ) : (
            <>
              Showing{' '}
              <span className="font-semibold text-slate-900">
                {startItem}–{endItem}
              </span>{' '}
              on this page
            </>
          )}
        </p>

        <div className="flex items-center gap-2">
          <label
            htmlFor="records-per-page"
            className="text-xs font-medium text-slate-500"
          >
            Rows
          </label>
          <select
            id="records-per-page"
            value={pageSize}
            disabled={isLoading}
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size} / page
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 sm:justify-end">
        <span className="text-xs font-medium text-slate-600">
          Page <span className="text-slate-900">{currentPage}</span>
          {totalPages !== null ? (
            <>
              {' '}
              of <span className="text-slate-900">{totalPages}</span>
            </>
          ) : null}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={isLoading || currentPage <= 1}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={isLoading || !hasNextPage}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
