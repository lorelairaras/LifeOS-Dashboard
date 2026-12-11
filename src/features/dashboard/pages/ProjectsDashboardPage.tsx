import { useState } from 'react'
import ProjectPanel from '@/features/projects/components/ProjectPanel'
import { usePanelParam } from '@/hooks/usePanelParam'
import { FolderKanban, Plus, Github, ExternalLink, Pencil, Trash2 } from 'lucide-react'
import type { Project, ProjectStatus } from '@/types'
import { useProjects } from '@/features/projects/hooks/useProjects'
import type { ProjectInput } from '@/features/projects/hooks/useProjects'
import ProjectForm from '@/features/projects/components/ProjectForm'
import PageHeader from '@/components/PageHeader'
import Modal from '@/components/Modal'
import ConfirmDialog from '@/components/ConfirmDialog'
import EmptyState from '@/components/EmptyState'
import Button from '@/components/Button'
import ViewSwitcher from '@/components/ViewSwitcher'
import DataTable, { type Column } from '@/components/DataTable'
import BoardView from '@/components/BoardView'
import FilterSelect from '@/components/FilterSelect'
import ListView from '@/components/ListView'
import SavedViewsBar from '@/components/SavedViewsBar'
import SearchFilter from '@/components/SearchFilter'
import { useSavedViews } from '@/hooks/useSavedViews'
import { matchesSearch, type FilterSpec } from '@/lib/savedViews'
import { useToast } from '@/hooks/useToast'

const STATUS_ORDER: ProjectStatus[] = ['idea', 'in_progress', 'complete', 'archived']

const STATUS_LABEL: Record<ProjectStatus, string> = {
  idea: 'Idea',
  in_progress: 'In Progress',
  complete: 'Complete',
  archived: 'Archived',
}

const STATUS_TONE: Record<ProjectStatus, string> = {
  idea: 'bg-rose/10 text-rose',
  in_progress: 'bg-dusk/10 text-dusk',
  complete: 'bg-ok/10 text-ok',
  archived: 'bg-hover text-muted',
}

// Filters and their allowed values (LIFE-VIEWS-001).
const PROJECT_FILTERS: FilterSpec = {
  q: { initial: '', allowed: null },
  status: { initial: 'all', allowed: ['all', ...STATUS_ORDER] },
}
const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  ...STATUS_ORDER.map((s) => ({ value: s, label: STATUS_LABEL[s] })),
]

function Tag({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded px-1.5 py-px text-xs font-medium ${className}`}
    >
      {children}
    </span>
  )
}

export default function ProjectsDashboardPage() {
  const toast = useToast()
  const { projects, loading, error, addProject, updateProject, deleteProject, undoAddProject } =
    useProjects()
  // View, filters and saved views, remembered in this browser (LIFE-VIEWS-001).
  const views = useSavedViews('projects', PROJECT_FILTERS)
  const { view, setView, filters } = views
  const filtered = projects.filter(
    (p) =>
      matchesSearch(filters.q, p.name) &&
      (view === 'board' || filters.status === 'all' || p.status === filters.status)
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

  const [formOpen, setFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [deletingProject, setDeletingProject] = useState<Project | null>(null)

  const handleOpenCreate = () => {
    setEditingProject(null)
    setFormOpen(true)
  }

  // Existing projects open in the side panel beside the list (LIFE-PANEL-001).
  const panel = usePanelParam()
  const handleOpenEdit = (project: Project) => panel.open(project.id)

  const handleFormClose = () => {
    setFormOpen(false)
    setEditingProject(null)
  }

  const handleFormSubmit = (data: ProjectInput) => {
    if (editingProject) {
      updateProject(editingProject.id, data)
    } else {
      const row = addProject(data)
      toast({
        message: `Project added: ${row.name}`,
        action: {
          label: 'Undo',
          onClick: () => {
            if (!undoAddProject(row))
              toast({ message: `Kept "${row.name}" because it changed after you added it` })
          },
        },
      })
    }
    handleFormClose()
  }

  const handleDeleteConfirm = () => {
    if (deletingProject) {
      const undo = deleteProject(deletingProject.id)
      toast({ message: 'Project deleted', action: { label: 'Undo', onClick: undo } })
    }
    setDeletingProject(null)
  }

  const linkCls =
    'flex h-8 w-8 items-center justify-center rounded text-muted transition-colors hover:bg-hover hover:text-ink'

  const actions = (project: Project) => (
    <>
      {project.githubUrl && project.githubUrl !== '#' && (
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.name} GitHub repository`}
          className={linkCls}
        >
          <Github size={14} aria-hidden="true" />
        </a>
      )}
      {project.liveDemoUrl && project.liveDemoUrl !== '#' && (
        <a
          href={project.liveDemoUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.name} live demo`}
          className={linkCls}
        >
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      )}
      <button
        type="button"
        aria-label={`Edit ${project.name}`}
        onClick={() => handleOpenEdit(project)}
        className={linkCls}
      >
        <Pencil size={14} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={`Delete ${project.name}`}
        onClick={() => setDeletingProject(project)}
        className={`${linkCls} hover:text-bad`}
      >
        <Trash2 size={14} aria-hidden="true" />
      </button>
    </>
  )

  const techChips = (project: Project, max: number) => (
    <span className="flex flex-wrap gap-1">
      {project.techStack.slice(0, max).map((tech) => (
        <span key={tech} className="rounded bg-hover px-1.5 py-px text-xs text-sec">
          {tech}
        </span>
      ))}
      {project.techStack.length > max && (
        <span className="text-xs text-muted">+{project.techStack.length - max}</span>
      )}
    </span>
  )

  const columns: Column<Project>[] = [
    {
      id: 'name',
      header: 'Name',
      render: (project) => (
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => handleOpenEdit(project)}
            className="block max-w-full truncate text-left font-medium text-ink hover:underline"
          >
            {project.name}
          </button>
          {project.problemSolved && (
            <p className="truncate text-xs text-muted">{project.problemSolved}</p>
          )}
        </div>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      className: 'w-28',
      render: (project) => (
        <Tag className={STATUS_TONE[project.status]}>{STATUS_LABEL[project.status]}</Tag>
      ),
    },
    {
      id: 'tech',
      header: 'Tech stack',
      className: 'w-56',
      render: (project) => techChips(project, 3),
    },
    {
      id: 'visibility',
      header: 'Visibility',
      className: 'hidden w-24 lg:table-cell',
      render: (project) => <span className="capitalize text-sec">{project.visibility}</span>,
    },
  ]

  const renderCard = (project: Project) => (
    <div className="group rounded border border-line bg-card p-2.5 shadow-sm">
      <button
        type="button"
        onClick={() => handleOpenEdit(project)}
        className="block w-full text-left text-sm font-medium text-ink hover:underline"
      >
        {project.name}
      </button>
      {project.problemSolved && (
        <p className="mt-1 line-clamp-2 text-xs text-muted">{project.problemSolved}</p>
      )}
      {project.techStack.length > 0 && <div className="mt-2">{techChips(project, 3)}</div>}
      <div className="-mb-1 -mr-1 mt-1 flex justify-end gap-0.5 transition-opacity [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
        {actions(project)}
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-[1100px]">
      <PageHeader
        icon={FolderKanban}
        title="Projects"
        description="Document your work and turn it into case studies."
      />

      {error && (
        <div
          role="alert"
          className="mb-4 rounded border border-bad/30 bg-bad/10 px-3 py-2 text-sm text-bad"
        >
          {error}
        </div>
      )}

      <div
        role="status"
        aria-live="polite"
        className={loading ? 'py-12 text-sm text-muted' : 'sr-only'}
      >
        {loading ? 'Loading projects…' : ''}
      </div>

      {loading ? null : projects.length === 0 ? (
        <EmptyState
          title="No projects yet"
          description="Add your first project to track progress and build your portfolio."
          action={{ label: 'Add Project', onClick: handleOpenCreate }}
          icon={<FolderKanban size={32} />}
        />
      ) : (
        <>
          <ViewSwitcher mode={view} onChange={setView}>
            <SearchFilter
              value={filters.q}
              onChange={(v) => views.setFilter('q', v)}
              label="Search projects"
            />
            {view !== 'board' && (
              <FilterSelect
                label="Status"
                value={filters.status}
                options={STATUS_OPTIONS}
                onChange={(v) => views.setFilter('status', v)}
              />
            )}
            <Button variant="primary" size="sm" onClick={handleOpenCreate}>
              <Plus size={14} aria-hidden="true" />
              Add Project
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
              <p className="text-sm text-sec">No projects match these filters.</p>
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
              groups={STATUS_ORDER.map((s) => ({ id: s, label: STATUS_LABEL[s] }))}
              getGroup={(p) => p.status}
              getId={(p) => p.id}
              renderRow={(project) => (
                <>
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(project)}
                    className="min-w-0 flex-1 line-clamp-2 text-left text-sm sm:line-clamp-none sm:truncate font-medium text-ink hover:underline"
                  >
                    {project.name}
                  </button>
                  <span className="hidden shrink-0 sm:inline">{techChips(project, 2)}</span>
                </>
              )}
              label="Projects by status"
              testId="project-list-view"
            />
          ) : view === 'table' ? (
            <DataTable
              rows={filtered}
              columns={columns}
              getRowId={(p) => p.id}
              label="Project list"
              testId="project-list"
              rowActions={actions}
            />
          ) : (
            <BoardView
              items={filtered}
              groups={STATUS_ORDER.map((s) => ({
                id: s,
                label: STATUS_LABEL[s],
                tone: STATUS_TONE[s],
              }))}
              getGroup={(p) => p.status}
              getId={(p) => p.id}
              getLabel={(p) => p.name}
              renderCard={renderCard}
              onMoveToGroup={(id, group) => {
                const project = projects.find((p) => p.id === id)
                if (!project) return
                const status = group as ProjectStatus
                updateProject(id, { status })
                toast({
                  message: `Moved to ${STATUS_LABEL[status]}`,
                  action: {
                    label: 'Undo',
                    onClick: () => updateProject(id, { status: project.status }),
                  },
                })
              }}
              label="Project board"
              testId="project-board"
            />
          )}
        </>
      )}

      <Modal
        isOpen={formOpen}
        onClose={handleFormClose}
        title={editingProject ? 'Edit Project' : 'Add Project'}
        maxWidth="max-w-xl"
      >
        <ProjectForm
          initialProject={editingProject ?? undefined}
          onSubmit={handleFormSubmit}
          onCancel={handleFormClose}
        />
      </Modal>

      <ProjectPanel id={panel.openId} onClose={panel.close} />

      <ConfirmDialog
        isOpen={!!deletingProject}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingProject(null)}
        title="Delete project"
        message={`Delete "${deletingProject?.name}"?`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}
