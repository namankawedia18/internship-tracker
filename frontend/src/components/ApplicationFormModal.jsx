import { AlertCircle, Loader2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { APPLICATION_STATUSES } from '../constants/applicationStatuses'
import { ApiError } from '../services/api'

function getTodayLocalDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function buildInitialValues(mode, initialData) {
  if (mode === 'edit' && initialData) {
    return {
      company_name: initialData.company_name ?? '',
      role: initialData.role ?? '',
      stipend:
        initialData.stipend !== undefined && initialData.stipend !== null
          ? String(initialData.stipend)
          : '',
      application_date: initialData.application_date ?? getTodayLocalDate(),
      status: initialData.status ?? 'Applied',
      job_link: initialData.job_link ?? '',
    }
  }

  return {
    company_name: '',
    role: '',
    stipend: '',
    application_date: getTodayLocalDate(),
    status: 'Applied',
    job_link: '',
  }
}

function validateForm(values) {
  const errors = {}

  const companyName = values.company_name.trim()
  if (!companyName) {
    errors.company_name = 'Company name is required.'
  } else if (companyName.length > 100) {
    errors.company_name = 'Company name must be 100 characters or fewer.'
  }

  const role = values.role.trim()
  if (!role) {
    errors.role = 'Role is required.'
  } else if (role.length > 100) {
    errors.role = 'Role must be 100 characters or fewer.'
  }

  const stipendRaw = values.stipend.trim()
  if (!stipendRaw) {
    errors.stipend = 'Monthly stipend is required.'
  } else if (!/^\d+$/.test(stipendRaw)) {
    errors.stipend = 'Monthly stipend must be a whole non-negative number.'
  }

  if (!values.application_date) {
    errors.application_date = 'Application date is required.'
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.application_date)) {
    errors.application_date = 'Enter a valid application date.'
  }

  if (!APPLICATION_STATUSES.includes(values.status)) {
    errors.status = 'Select a valid application status.'
  }

  const jobLink = values.job_link.trim()
  if (!jobLink) {
    errors.job_link = 'Job link is required.'
  } else if (jobLink.length > 2083) {
    errors.job_link = 'Job link must be 2083 characters or fewer.'
  } else {
    try {
      const parsed = new URL(jobLink)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.job_link = 'Job link must start with http:// or https://.'
      }
    } catch {
      errors.job_link = 'Enter a valid HTTP or HTTPS URL.'
    }
  }

  return errors
}

export default function ApplicationFormModal({
  mode = 'create',
  initialData = null,
  onClose,
  onSubmit,
}) {
  const [formValues, setFormValues] = useState(() =>
    buildInitialValues(mode, initialData),
  )
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const companyInputRef = useRef(null)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      companyInputRef.current?.focus()
    }, 0)

    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSubmitting, onClose])

  const isEditMode = mode === 'edit'

  const handleFieldChange = (field) => (event) => {
    const value = event.target.value
    setFormValues((prev) => ({ ...prev, [field]: value }))
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
    if (submitError) {
      setSubmitError(null)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    const validationErrors = validateForm(formValues)
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors)
      return
    }

    const normalizedPayload = {
      company_name: formValues.company_name.trim(),
      role: formValues.role.trim(),
      stipend: Number.parseInt(formValues.stipend.trim(), 10),
      application_date: formValues.application_date,
      status: formValues.status,
      job_link: formValues.job_link.trim(),
    }

    let payloadToSend = normalizedPayload

    if (isEditMode && initialData) {
      const changedFields = {}

      if (normalizedPayload.company_name !== initialData.company_name) {
        changedFields.company_name = normalizedPayload.company_name
      }
      if (normalizedPayload.role !== initialData.role) {
        changedFields.role = normalizedPayload.role
      }
      if (normalizedPayload.stipend !== initialData.stipend) {
        changedFields.stipend = normalizedPayload.stipend
      }
      if (normalizedPayload.application_date !== initialData.application_date) {
        changedFields.application_date = normalizedPayload.application_date
      }
      if (normalizedPayload.status !== initialData.status) {
        changedFields.status = normalizedPayload.status
      }
      if (normalizedPayload.job_link !== initialData.job_link) {
        changedFields.job_link = normalizedPayload.job_link
      }

      if (Object.keys(changedFields).length === 0) {
        setSubmitError('No changes detected. Update a field before saving.')
        return
      }

      payloadToSend = changedFields
    }

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      await onSubmit(payloadToSend)
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors) {
        setFieldErrors((prev) => ({ ...prev, ...error.fieldErrors }))
      }
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Unable to save the application. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose()
        }
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="application-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {isEditMode ? 'Edit Application' : 'Add Application'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEditMode
                ? 'Update the details for this internship application.'
                : 'Enter the details of your internship application.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
          {submitError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                aria-hidden="true"
              />
              <span>{submitError}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="company_name"
              className="block text-sm font-medium text-slate-700"
            >
              Company Name <span className="text-rose-600">*</span>
            </label>
            <input
              ref={companyInputRef}
              id="company_name"
              name="company_name"
              type="text"
              maxLength={100}
              required
              disabled={isSubmitting}
              value={formValues.company_name}
              onChange={handleFieldChange('company_name')}
              placeholder="e.g. Razorpay"
              className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
                fieldErrors.company_name
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
            {fieldErrors.company_name && (
              <p className="mt-1 text-xs text-rose-600">
                {fieldErrors.company_name}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="role"
              className="block text-sm font-medium text-slate-700"
            >
              Role <span className="text-rose-600">*</span>
            </label>
            <input
              id="role"
              name="role"
              type="text"
              maxLength={100}
              required
              disabled={isSubmitting}
              value={formValues.role}
              onChange={handleFieldChange('role')}
              placeholder="e.g. Software Engineering Intern"
              className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
                fieldErrors.role
                  ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
            {fieldErrors.role && (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.role}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="stipend"
                className="block text-sm font-medium text-slate-700"
              >
                Monthly Stipend (INR) <span className="text-rose-600">*</span>
              </label>
              <input
                id="stipend"
                name="stipend"
                type="number"
                min={0}
                step={1}
                required
                disabled={isSubmitting}
                value={formValues.stipend}
                onChange={handleFieldChange('stipend')}
                placeholder="e.g. 50000"
                className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
                  fieldErrors.stipend
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {fieldErrors.stipend && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.stipend}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="application_date"
                className="block text-sm font-medium text-slate-700"
              >
                Application Date <span className="text-rose-600">*</span>
              </label>
              <input
                id="application_date"
                name="application_date"
                type="date"
                required
                disabled={isSubmitting}
                value={formValues.application_date}
                onChange={handleFieldChange('application_date')}
                className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
                  fieldErrors.application_date
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {fieldErrors.application_date && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.application_date}
                </p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="status"
                className="block text-sm font-medium text-slate-700"
              >
                Application Status <span className="text-rose-600">*</span>
              </label>
              <select
                id="status"
                name="status"
                required
                disabled={isSubmitting}
                value={formValues.status}
                onChange={handleFieldChange('status')}
                className={`mt-1.5 w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
                  fieldErrors.status
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              >
                {APPLICATION_STATUSES.map((statusOption) => (
                  <option key={statusOption} value={statusOption}>
                    {statusOption}
                  </option>
                ))}
              </select>
              {fieldErrors.status && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.status}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="job_link"
                className="block text-sm font-medium text-slate-700"
              >
                Job Link <span className="text-rose-600">*</span>
              </label>
              <input
                id="job_link"
                name="job_link"
                type="url"
                maxLength={2083}
                required
                disabled={isSubmitting}
                value={formValues.job_link}
                onChange={handleFieldChange('job_link')}
                placeholder="https://company.com/careers/job"
                className={`mt-1.5 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:bg-slate-50 disabled:text-slate-500 ${
                  fieldErrors.job_link
                    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20'
                }`}
              />
              {fieldErrors.job_link && (
                <p className="mt-1 text-xs text-rose-600">
                  {fieldErrors.job_link}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{isEditMode ? 'Saving...' : 'Adding...'}</span>
                </>
              ) : (
                <span>{isEditMode ? 'Save Changes' : 'Add Application'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
