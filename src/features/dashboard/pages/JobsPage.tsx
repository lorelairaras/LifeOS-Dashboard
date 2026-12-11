import { useState } from 'react'
import JobPanel from '@/features/jobs/components/JobPanel'
import { usePanelParam } from '@/hooks/usePanelParam'
import { Plus, Briefcase, ExternalLink, Pencil, Trash2, TriangleAlert } from 'lucide-react'
import type { JobApplication, ApplicationStatus } from '@/types'
import { useJobs } from '@/features/jobs/hooks/useJobs'
import type { JobInput } from '@/features/jobs/hooks/useJobs'
import JobForm from '@/features/jobs/components/JobForm'
import { STATUS_LABELS, STATUS_VARIANTS, JOB_TYPE_LABELS } from '@/features/jobs/data/jobCategories'
import PageHeader from '@/components/PageHeader'
import EmptyState from '@/components/EmptyState'
import Modal from '@/components/Modal'
import ConfirmDialog from '@/components/ConfirmDialog'
import Button from '@/components/Button'
import Badge from '@/components/Badge'
import FilterSelect from '@/components/FilterSelect'
import ViewSwitcher from '@/components/ViewSwitcher'
import DataTable, { type Column } from '@/components/DataTable'
import BoardView from '@/components/BoardView'
import { toneClasses } from '@/components/tones'
import ListView from '@/components/ListView'
import SavedViewsBar from '@/components/SavedViewsBar'
import SearchFilter from '@/components/SearchFilter'
import { useSavedViews } from '@/hooks/useSavedViews'
import { matchesSearch, type FilterSpec } from '@/lib/savedViews'
import { isOverdue, formatDate } from '@/utils/dateUtils'
import { useToast } from '@/hooks/useToast'

const STATUS_ORDER = Object.keys(STATUS_LABELS) as ApplicationStatus[]
const STATUS_OPTIONS: Array<{ value: ApplicationStatus | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  ...STATUS_ORDER.map((s) => ({ value: s, label: STATUS_LABELS[s] })),
]

// Filters and their allowed values (LIFE-VIEWS-001).
const JOB_FILTERS: FilterSpec = {
  q: { initial: '', allowed: null },
  status: { initial: 'all', allowed: ['all', ...STATUS_ORDER] },
}

const iconBtn =
  'flex h-8 w-8 items-center justify-center rounded text-muted transition-colors hover:bg-hover hover:text-ink'

function FollowUp({ job }: { job: JobApplication }) {
  if (!job.followUpDate) return <span className="text-muted">—</span>
  const due = isOverdue(job.followUpDate) && job.status !== 'rejected' && job.status !== 'closed'
  return (
    <span className={`whitespace-nowrap ${due ? 'font-medium text-ochre' : 'text-sec'}`}>
      {due && <TriangleAlert size={13} aria-hidden="true" className="mr-1 inline align-[-2px]" />}
      {formatDate(job.followUpDate)}
      {due && <span className="sr-only"> (follow-up due)</span>}
    </span>
  )
}

export default function JobsPage() {
  const toast = useToast()
  const { jobs, loading, error, addJob, updateJob, deleteJob, undoAddJob } = useJobs()
  // View, filters and saved views, remembered in this browser (LIFE-VIEWS-001).
  const views = useSavedViews('jobs', JOB_FILTERS)
  const { view, setView, filters } = views
  const [formOpen, setFormOpen] = useState(false)
  const [editingJob, setEditingJob] = useState<JobApplication | null>(null)
  const [deletingJob, setDeletingJob] = useState<JobApplication | null>(null)

  const filtered = jobs.filter(
    (j) =>
      matchesSearch(filters.q, j.company, j.role) &&
      (view === 'board' || filters.status === 'all' || j.status === filters.status)
  )
  const deleteView = (id: string, name: string) => {
    const undo = views.remove(id)
    toast({
      message: `View deleted: ${name}`,
      action: {
        label: 'Undo',
        onClick: () => {
          if (!undo())
            toast({ message: `Could not restore ${name}: the name is in use or the list is full` })
        },
      },
    })
  }

  const openCreate = () => {
    setEditingJob(null)
    setFormOpen(true)
  }
  // Existing applications open in the side panel beside the list (LIFE-PANEL-001).
  const panel = usePanelParam()
  const openEdit = (job: JobApplication) => panel.open(job.id)
  const closeForm = () => {
    setFormOpen(false)
    setEditingJob(null)
  }
  const submitForm = (data: JobInput) => {
    if (editingJob) updateJob(editingJob.id, data)
    else {
      const row = addJob(data)
      toast({
        message: `Application added: ${row.company}`,
        action: {
          label: 'Undo',
          onClick: () => {
            if (!undoAddJob(row))
              toast({ message: `Kept "${row.company}" because it changed after you added it` })
          },
        },
      })
    }
    closeForm()
  }
  const confirmDelete = () => {
    if (deletingJob) {
      const undo = deleteJob(deletingJob.id)
      toast({ message: 'Application deleted', action: { label: 'Undo', onClick: undo } })
    }
    setDeletingJob(null)
  }

  const actions = (job: JobApplication) => (
    <>
      {job.jobUrl && (
        <a
          href={job.jobUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open job posting: ${job.company}`}
          className={iconBtn}
        >
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      )}
      <button
        type="button"
        aria-label={`Edit application: ${job.company}`}
        onClick={() => openEdit(job)}
        className={iconBtn}
      >
        <Pencil size={14} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={`Delete application: ${job.company}`}
        onClick={() => setDeletingJob(job)}
        className={`${iconBtn} hover:text-bad`}
      >
        <Trash2 size={14} aria-hidden="true" />
      </button>
    </>
  )

  const columns: Column<JobApplication>[] = [
    {
      id: 'company',
      header: 'Company',
      render: (job) => (
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => openEdit(job)}
            className="block max-w-full truncate text-left font-medium text-ink hover:underline"
          >
            {job.company}
          </button>
          <p className="truncate text-xs text-muted">{job.role}</p>
        </div>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      className: 'w-32',
      render: (job) => (
        <Badge label={STATUS_LABELS[job.status]} variant={STATUS_VARIANTS[job.status]} />
      ),
    },
    {
      id: 'type',
      header: 'Type',
      className: 'hidden w-24 md:table-cell',
      render: (job) => (
        <span className="text-sec">{job.jobType ? JOB_TYPE_LABELS[job.jobType] : '—'}</span>
      ),
    },
    {
      id: 'location',
      header: 'Location',
      className: 'w-36',
      render: (job) => <span className="block truncate text-sec">{job.location || '—'}</span>,
    },
    {
      id: 'applied',
      header: 'Applied',
      className: 'hidden w-28 sm:table-cell',
      render: (job) => (
        <span className="whitespace-nowrap text-sec">
          {job.dateApplied ? formatDate(job.dateApplied) : '—'}
        </span>
      ),
    },
    {
      id: 'follow',
      header: 'Follow-up',
      className: 'w-32',
      render: (job) => <FollowUp job={job} />,
    },
  ]

  const renderCard = (job: JobApplication) => (
    <div className="group rounded border border-line bg-card p-2.5 shadow-sm">
      <div className="flex items-start gap-1">
        <button
          type="button"
          onClick={() => openEdit(job)}
          className="min-w-0 flex-1 text-left hover:underline"
        >
          <span className="block truncate text-sm font-medium text-ink">{job.company}</span>
          <span className="block truncate text-xs text-muted">{job.role}</span>
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
        {job.jobType && (
          <span className="rounded bg-hover px-1.5 py-px text-sec">
            {JOB_TYPE_LABELS[job.jobType]}
          </span>
        )}
        {job.followUpDate && <FollowUp job={job} />}
      </div>
      <div className="-mb-1 -mr-1 mt-1 flex justify-end gap-0.5 transition-opacity [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
        {actions(job)}
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-[1100px]">
      <PageHeader
        icon={Briefcase}
        title="Job Tracker"
        description="Track every application, status, and follow-up."
      />

      <div
        role="status"
        aria-live="polite"
        className={loading ? 'py-12 text-sm text-muted' : 'sr-only'}
      >
        {loading ? 'Loading applications…' : ''}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded border border-bad/30 bg-bad/10 px-3 py-2 text-sm text-bad"
        >
          {error}
        </div>
      )}

      {!loading && jobs.length === 0 ? (
        <EmptyState
          title="No roles in the pipeline"
          description="Start logging your job search so you never lose track of where you've applied."
          action={{ label: 'Add Application', onClick: openCreate }}
          icon={<Briefcase size={32} />}
        />
      ) : (
        !loading && (
          <>
            <ViewSwitcher mode={view} onChange={setView}>
              <SearchFilter
                value={filters.q}
                onChange={(v) => views.setFilter('q', v)}
                label="Search applications"
              />
              {view !== 'board' && (
                <FilterSelect
                  label="Status"
                  value={filters.status}
                  options={STATUS_OPTIONS}
                  onChange={(v) => views.setFilter('status', v)}
                />
              )}
              <Button variant="primary" size="sm" onClick={openCreate}>
                <Plus size={14} aria-hidden="true" />
                Add Application
              </Button>
            </ViewSwitcher>
            <SavedViewsBar
              views={views.saved}
              activeId={views.active?.id}
              onApply={views.apply}
              onSave={views.save}
              onDelete={deleteView}
              onClear={views.isFiltered && filtered.length > 0 ? views.clear : undefined}
            />

            {filtered.length === 0 ? (
              <div className="rounded-panel border border-dashed border-line px-6 py-10">
                <p className="text-sm text-sec">No applications match these filters.</p>
                <button
                  type="button"
                  className="mt-1 text-sm text-accent hover:underline"
                  onClick={views.clear}
                >
                  Clear filters
                </button>
              </div>
            ) : view === 'list' ? (
              <ListView
                items={filtered}
                groups={STATUS_ORDER.map((s) => ({ id: s, label: STATUS_LABELS[s] }))}
                getGroup={(j) => j.status}
                getId={(j) => j.id}
                renderRow={(job) => (
                  <>
                    <button
                      type="button"
                      onClick={() => openEdit(job)}
                      className="min-w-0 flex-1 line-clamp-2 text-left text-sm sm:line-clamp-none sm:truncate text-ink hover:underline"
                    >
                      <span className="font-medium">{job.company}</span>
                      <span className="text-muted"> · {job.role}</span>
                    </button>
                    <span className="w-28 shrink-0 text-right text-xs">
                      <FollowUp job={job} />
                    </span>
                  </>
                )}
                label="Applications by status"
                testId="job-list-view"
              />
            ) : view === 'table' ? (
              <DataTable
                rows={filtered}
                columns={columns}
                getRowId={(j) => j.id}
                label="Job application list"
                testId="job-list"
                rowActions={actions}
                onAdd={openCreate}
                addLabel="New application"
              />
            ) : (
              <BoardView
                items={filtered}
                groups={STATUS_ORDER.map((s) => ({
                  id: s,
                  label: STATUS_LABELS[s],
                  tone: toneClasses[STATUS_VARIANTS[s]],
                }))}
                getGroup={(j) => j.status}
                getId={(j) => j.id}
                getLabel={(j) => `${j.company}, ${j.role}`}
                renderCard={renderCard}
                onMoveToGroup={(id, group) => {
                  const job = jobs.find((j) => j.id === id)
                  if (!job) return
                  const status = group as ApplicationStatus
                  updateJob(id, { status })
                  toast({
                    message: `Moved to ${STATUS_LABELS[status]}`,
                    action: { label: 'Undo', onClick: () => updateJob(id, { status: job.status }) },
                  })
                }}
                label="Application board"
                testId="job-board"
              />
            )}
          </>
        )
      )}

      <Modal
        isOpen={formOpen}
        onClose={closeForm}
        title={editingJob ? 'Edit Application' : 'Log Application'}
      >
        <JobForm initialJob={editingJob ?? undefined} onSubmit={submitForm} onCancel={closeForm} />
      </Modal>

      <JobPanel id={panel.openId} onClose={panel.close} />

      <ConfirmDialog
        isOpen={!!deletingJob}
        onConfirm={confirmDelete}
        onCancel={() => setDeletingJob(null)}
        title="Delete application"
        message={`Delete your application to "${deletingJob?.company}"?`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}
