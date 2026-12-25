import { useUser } from '@clerk/react'
import { Info, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import ApplicationToolbar from '../components/ApplicationToolbar'
import ApplicationsTable from '../components/ApplicationsTable'
import DashboardHeader from '../components/DashboardHeader'
import EmptyState from '../components/EmptyState'
import LoadingSpinner from '../components/LoadingSpinner'
import Navbar from '../components/Navbar'
import Pagination from '../components/Pagination'
import SummaryCards from '../components/SummaryCards'
import { mockApplications } from '../data/mockApplications'

export default function DashboardPage() {
  const { isLoaded } = useUser()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sortBy, setSortBy] = useState('id')
  const [sortOrder, setSortOrder] = useState('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const [placeholderNotice, setPlaceholderNotice] = useState(null)

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = mockApplications.filter((app) => {
      if (statusFilter && app.status !== statusFilter) {
        return false
      }
      if (query && !app.company_name.toLowerCase().includes(query)) {
        return false
      }
      return true
    })

    return [...filtered].sort((a, b) => {
      let comparison = 0
      if (sortBy === 'company_name') {
        comparison = a.company_name.localeCompare(b.company_name)
      } else {
        comparison = a.id - b.id
      }

      if (comparison === 0) {
        return a.id - b.id
      }
      return sortOrder === 'asc' ? comparison : -comparison
    })
  }, [searchQuery, statusFilter, sortBy, sortOrder])

  if (!isLoaded) {
    return <LoadingSpinner label="Loading your dashboard..." />
  }

  const totalItems = filteredAndSorted.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedApplications = filteredAndSorted.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  )

  const hasActiveFilters = Boolean(searchQuery.trim() || statusFilter)

  const handleSearchChange = (value) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }

  const handleStatusChange = (value) => {
    setStatusFilter(value)
    setCurrentPage(1)
  }

  const handleSortByChange = (value) => {
    setSortBy(value)
    setCurrentPage(1)
  }

  const handleToggleSortOrder = () => {
    setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    setCurrentPage(1)
  }

  const handlePageSizeChange = (size) => {
    setPageSize(size)
    setCurrentPage(1)
  }

  const handleClearFilters = () => {
    setSearchQuery('')
    setStatusFilter('')
    setCurrentPage(1)
  }

  const handleAddPlaceholder = () => {
    setPlaceholderNotice(
      'Add Application modal is a UI placeholder until CRUD integration.',
    )
  }

  const handleEditPlaceholder = (app) => {
    setPlaceholderNotice(
      `Edit action for ${app.company_name} is a UI placeholder until CRUD integration.`,
    )
  }

  const handleDeletePlaceholder = (app) => {
    setPlaceholderNotice(
      `Delete action for ${app.company_name} is a UI placeholder until CRUD integration.`,
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-[1536px] space-y-4 px-4 py-6 sm:px-6 lg:px-8">
        <DashboardHeader onAddClick={handleAddPlaceholder} />

        {placeholderNotice && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-sm text-indigo-900"
          >
            <div className="flex items-center gap-2.5">
              <Info className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
              <span>{placeholderNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setPlaceholderNotice(null)}
              aria-label="Dismiss notice"
              className="rounded-md p-1 text-indigo-700 transition-colors hover:bg-indigo-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <SummaryCards applications={mockApplications} />

        <ApplicationToolbar
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          statusFilter={statusFilter}
          onStatusChange={handleStatusChange}
          sortBy={sortBy}
          onSortByChange={handleSortByChange}
          sortOrder={sortOrder}
          onToggleSortOrder={handleToggleSortOrder}
        />

        {mockApplications.length === 0 ? (
          <EmptyState onAddClick={handleAddPlaceholder} />
        ) : paginatedApplications.length === 0 ? (
          <EmptyState
            title="No applications yet"
            description="No applications match your current search or status filter."
            hasActiveFilters={hasActiveFilters}
            onClearFilters={handleClearFilters}
            onAddClick={handleAddPlaceholder}
          />
        ) : (
          <div className="space-y-3">
            <ApplicationsTable
              applications={paginatedApplications}
              onEditClick={handleEditPlaceholder}
              onDeleteClick={handleDeletePlaceholder}
            />

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={totalItems}
              pageSize={pageSize}
              onPageChange={setCurrentPage}
              onPageSizeChange={handlePageSizeChange}
            />
          </div>
        )}
      </main>
    </div>
  )
}
