import { useUser } from '@clerk/react'
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import ApplicationFormModal from '../components/ApplicationFormModal'
import ApplicationToolbar from '../components/ApplicationToolbar'
import ApplicationsTable from '../components/ApplicationsTable'
import DashboardHeader from '../components/DashboardHeader'
import DeleteConfirmationModal from '../components/DeleteConfirmationModal'
import EmptyState from '../components/EmptyState'
import LoadingSpinner from '../components/LoadingSpinner'
import Navbar from '../components/Navbar'
import Notification from '../components/Notification'
import Pagination from '../components/Pagination'
import SummaryCards from '../components/SummaryCards'
import { useAuthenticatedFetch } from '../hooks/useAuthenticatedFetch'
import { ApiError } from '../services/api'
import {
  createApplication,
  deleteApplication,
  fetchApplications,
  updateApplication,
} from '../services/applicationService'

const INITIAL_SUMMARY = {
  total: 0,
  applied: 0,
  interview: 0,
  offer: 0,
  rejected: 0,
}

function DashboardContent({ userId, isAuthLoaded, isSignedIn, request }) {
  const [applications, setApplications] = useState([])
  const [totalItems, setTotalItems] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [summary, setSummary] = useState(INITIAL_SUMMARY)
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false)
  const [isFetching, setIsFetching] = useState(true)
  const [fetchError, setFetchError] = useState(null)

  const [searchInput, setSearchInput] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sortBy, setSortBy] = useState('id')
  const [sortOrder, setSortOrder] = useState('desc')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [refreshIndex, setRefreshIndex] = useState(0)

  const [formModal, setFormModal] = useState({
    isOpen: false,
    mode: 'create',
    application: null,
  })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [notification, setNotification] = useState(null)

  const searchDebounceRef = useRef(null)

  useEffect(() => {
    return () => {
      if (searchDebounceRef.current) {
        window.clearTimeout(searchDebounceRef.current)
      }
    }
  }, [])

  // Auto-dismiss transient notifications
  useEffect(() => {
    if (!notification) {
      return undefined
    }

    const timer = window.setTimeout(() => {
      setNotification(null)
    }, 4500)

    return () => window.clearTimeout(timer)
  }, [notification])

  // Fetch filtered, sorted, paginated applications & summary counts from FastAPI
  useEffect(() => {
    if (!isAuthLoaded || !isSignedIn || !userId) {
      return undefined
    }

    const controller = new AbortController()

    async function loadApplications() {
      setIsFetching(true)
      setFetchError(null)

      try {
        const data = await fetchApplications(
          request,
          {
            page: currentPage,
            limit: pageSize,
            status: statusFilter || undefined,
            company: debouncedSearch || undefined,
            sortBy,
            order: sortOrder,
          },
          { signal: controller.signal },
        )

        if (controller.signal.aborted) {
          return
        }

        if (
          !data ||
          !Array.isArray(data.items) ||
          typeof data.total !== 'number' ||
          typeof data.total_pages !== 'number' ||
          !data.summary
        ) {
          setFetchError('Received an unexpected response from the backend.')
          setApplications([])
          return
        }

        if (data.items.length === 0 && currentPage > 1 && data.total > 0) {
          setCurrentPage(Math.max(1, data.total_pages || currentPage - 1))
          return
        }

        setApplications(data.items)
        setTotalItems(data.total)
        setTotalPages(data.total_pages)
        setSummary(data.summary)
        setHasLoadedOnce(true)
      } catch (error) {
        if (error?.name === 'AbortError' || controller.signal.aborted) {
          return
        }

        setFetchError(
          error instanceof ApiError
            ? error.message
            : 'Unable to load applications. Please try again.',
        )
        setApplications([])
      } finally {
        if (!controller.signal.aborted) {
          setIsFetching(false)
        }
      }
    }

    loadApplications()

    return () => {
      controller.abort()
    }
  }, [
    isAuthLoaded,
    isSignedIn,
    userId,
    currentPage,
    pageSize,
    statusFilter,
    debouncedSearch,
    sortBy,
    sortOrder,
    refreshIndex,
    request,
  ])

  const closeFormModal = useCallback(() => {
    setFormModal({ isOpen: false, mode: 'create', application: null })
  }, [])

  const closeDeleteModal = useCallback(() => {
    setDeleteTarget(null)
  }, [])

  const hasActiveFilters = Boolean(debouncedSearch || statusFilter)

  const handleOpenCreate = () => {
    setFormModal({ isOpen: true, mode: 'create', application: null })
  }

  const handleOpenEdit = (application) => {
    setFormModal({ isOpen: true, mode: 'edit', application })
  }

  const handleFormSubmit = async (payload) => {
    if (formModal.mode === 'edit' && formModal.application) {
      await updateApplication(request, formModal.application.id, payload)
      closeFormModal()
      setNotification({
        type: 'success',
        message: 'Application updated successfully.',
      })
      setRefreshIndex((prev) => prev + 1)
      return
    }

    await createApplication(request, payload)
    closeFormModal()
    setNotification({
      type: 'success',
      message: 'Application added successfully.',
    })
    if (currentPage !== 1) {
      setCurrentPage(1)
    } else {
      setRefreshIndex((prev) => prev + 1)
    }
  }

  const handleConfirmDelete = async (application) => {
    await deleteApplication(request, application.id)
    closeDeleteModal()
    setNotification({
      type: 'success',
      message: `Deleted ${application.company_name} application.`,
    })

    if (applications.length === 1 && currentPage > 1) {
      setCurrentPage((prev) => Math.max(1, prev - 1))
    } else {
      setRefreshIndex((prev) => prev + 1)
    }
  }

  const handleSearchChange = (value) => {
    setSearchInput(value)
    if (searchDebounceRef.current) {
      window.clearTimeout(searchDebounceRef.current)
    }
    searchDebounceRef.current = window.setTimeout(() => {
      setDebouncedSearch(value.trim())
      setCurrentPage(1)
    }, 300)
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
    if (searchDebounceRef.current) {
      window.clearTimeout(searchDebounceRef.current)
    }
    setSearchInput('')
    setDebouncedSearch('')
    setStatusFilter('')
    setCurrentPage(1)
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="mx-auto max-w-[1536px] space-y-4 px-4 py-6 sm:px-6 lg:px-8">
        <DashboardHeader onAddClick={handleOpenCreate} />

        {notification && (
          <Notification
            type={notification.type}
            message={notification.message}
            onDismiss={() => setNotification(null)}
          />
        )}

        <SummaryCards summary={summary} isLoading={isFetching && !hasLoadedOnce} />

        <ApplicationToolbar
          searchQuery={searchInput}
          onSearchChange={handleSearchChange}
          statusFilter={statusFilter}
          onStatusChange={handleStatusChange}
          sortBy={sortBy}
          onSortByChange={handleSortByChange}
          sortOrder={sortOrder}
          onToggleSortOrder={handleToggleSortOrder}
        />

        {isFetching ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center shadow-xs">
            <Loader2
              className="h-7 w-7 animate-spin text-indigo-600"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-medium text-slate-600">
              Loading your applications...
            </p>
          </div>
        ) : fetchError ? (
          <div
            role="alert"
            className="flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-white px-6 py-12 text-center shadow-xs"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertCircle className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              Unable to load applications
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-slate-600">
              {fetchError}
            </p>
            <button
              type="button"
              onClick={() => setRefreshIndex((prev) => prev + 1)}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : summary.total === 0 ? (
          <EmptyState onAddClick={handleOpenCreate} />
        ) : applications.length === 0 ? (
          <EmptyState
            title="No matching applications"
            description="No applications match your current search or status filter."
            hasActiveFilters={hasActiveFilters}
            onClearFilters={handleClearFilters}
            onAddClick={handleOpenCreate}
          />
        ) : (
          <div className="space-y-3">
            <ApplicationsTable
              applications={applications}
              onEditClick={handleOpenEdit}
              onDeleteClick={setDeleteTarget}
            />

            <Pagination
              currentPage={currentPage}
              pageSize={pageSize}
              itemCountOnPage={applications.length}
              totalItems={totalItems}
              totalPages={totalPages}
              isLoading={isFetching}
              onPageChange={setCurrentPage}
              onPageSizeChange={handlePageSizeChange}
            />
          </div>
        )}
      </main>

      {formModal.isOpen && (
        <ApplicationFormModal
          key={`${formModal.mode}-${formModal.application?.id ?? 'new'}`}
          mode={formModal.mode}
          initialData={formModal.application}
          onClose={closeFormModal}
          onSubmit={handleFormSubmit}
        />
      )}

      {deleteTarget && (
        <DeleteConfirmationModal
          key={deleteTarget.id}
          application={deleteTarget}
          onCancel={closeDeleteModal}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  )
}

export default function DashboardPage() {
  const { isLoaded, user } = useUser()
  const { isAuthLoaded, isSignedIn, request } = useAuthenticatedFetch()
  const currentUserId = user?.id ?? null

  if (!isLoaded || !isAuthLoaded) {
    return <LoadingSpinner label="Loading your dashboard..." />
  }

  return (
    <DashboardContent
      key={currentUserId ?? 'signed-out'}
      userId={currentUserId}
      isAuthLoaded={isAuthLoaded}
      isSignedIn={isSignedIn}
      request={request}
    />
  )
}
