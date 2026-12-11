import { useEffect, useState } from 'react'
import { useToast } from '@/hooks/useToast'
import { useSearchParams } from 'react-router-dom'
import { Plus, CheckSquare, CheckCircle2, Circle, Pencil, Trash2 } from 'lucide-react'
import type { Task, TaskStatus } from '@/types'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import type { TaskInput } from '@/features/tasks/hooks/useTasks'
import TaskForm from '@/features/tasks/components/TaskForm'
import TaskPanel from '@/features/tasks/components/TaskPanel'
import { usePanelParam } from '@/hooks/usePanelParam'
import TaskFilters from '@/features/tasks/components/TaskFilters'
import { TASK_FILTERS } from '@/features/tasks/taskFilters'
import {
  taskStatusOrder,
  taskStatusLabel,
  taskStatusTone,
  taskPriorityLabel,
  taskPriorityTone,
} from '@/features/tasks/taskMeta'
import PageHeader from '@/components/PageHeader'
import EmptyState from '@/components/EmptyState'
import Modal from '@/components/Modal'
import ConfirmDialog from '@/components/ConfirmDialog'
import Button from '@/components/Button'
import ViewSwitcher from '@/components/ViewSwitcher'
import DataTable, { type Column } from '@/components/DataTable'
import BoardView from '@/components/BoardView'
import ListView from '@/components/ListView'
import SavedViewsBar from '@/components/SavedViewsBar'
import { useSavedViews } from '@/hooks/useSavedViews'
import { DUE_GROUPS, dueGroup, matchesSearch } from '@/lib/savedViews'
import { localIsoDate } from '@/features/habits/utils/dates'
import { isOverdue, formatDate } from '@/utils/dateUtils'

const iconBtn =
  'flex h-8 w-8 items-center justify-center rounded text-muted transition-colors hover:bg-hover hover:text-ink'

function Tag({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded px-1.5 py-px text-xs font-medium ${className}`}
    >
      {children}
    </span>
  )
}

function DoneToggle({ task, onToggle }: { task: Task; onToggle: (id: string) => void }) {
  const done = task.status === 'done'
  return (
    <button
      type="button"
      aria-label={done ? `Mark "${task.title}" as to do` : `Mark "${task.title}" as done`}
      onClick={() => onToggle(task.id)}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded text-muted hover:bg-hover hover:text-ok"
    >
      {done ? (
        <CheckCircle2 size={18} className="text-ok" aria-hidden="true" />
      ) : (
        <Circle size={18} aria-hidden="true" />
      )}
    </button>
  )
}

function DueDate({ task }: { task: Task }) {
  if (!task.dueDate) return <span className="text-muted">—</span>
  const overdue = task.status !== 'done' && isOverdue(task.dueDate)
  return (
    <span className={`whitespace-nowrap ${overdue ? 'font-medium text-ochre' : 'text-sec'}`}>
      {formatDate(task.dueDate)}
      {overdue && <span className="sr-only"> (due or overdue)</span>}
    </span>
  )
}

export default function TasksPage() {
  const toast = useToast()
  const { tasks, loading, error, addTask, updateTask, deleteTask, undoAddTask } = useTasks()
  // Toggling done; marking done offers Undo (it restores the exact previous status).
  const toggleDone = (id: string) => {
    const task = tasks.find((t) => t.id === id)
    if (!task) return
    if (task.status === 'done') {
      updateTask(id, { status: 'todo' })
      return
    }
    const previous = task.status
    updateTask(id, { status: 'done' })
    toast({
      message: `Done: ${task.title}`,
      action: { label: 'Undo', onClick: () => updateTask(id, { status: previous }) },
    })
  }
  // View, filters and saved views, remembered in this browser (LIFE-VIEWS-001).
  const views = useSavedViews('tasks', TASK_FILTERS)
  const { view, setView, filters } = views
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [newStatus, setNewStatus] = useState<TaskStatus | undefined>(undefined)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)

  const filtered = tasks.filter((t) => {
    if (!matchesSearch(filters.q, t.title)) return false
    if (view !== 'board' && filters.status !== 'all' && t.status !== filters.status) return false
    if (filters.priority !== 'all' && t.priority !== filters.priority) return false
    if (filters.category !== 'all' && t.category !== filters.category) return false
    return true
  })
  const today = localIsoDate()

  const openCreate = (status?: TaskStatus) => {
    setEditingTask(null)
    setNewStatus(status)
    setFormOpen(true)
  }
  // Existing tasks open in the side panel beside the list (LIFE-PANEL-001).
  const panel = usePanelParam()
  const openEdit = (task: Task) => panel.open(task.id)
  // "New task" from Ctrl+K (or any link with ?new=1) opens the form straight away.
  const [params, setParams] = useSearchParams()
  useEffect(() => {
    if (params.get('new') === '1') {
      setEditingTask(null)
      setNewStatus(undefined)
      setFormOpen(true)
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.delete('new')
          return next
        },
        { replace: true }
      )
    }
  }, [params, setParams])

  const closeForm = () => {
    setFormOpen(false)
    setEditingTask(null)
    setNewStatus(undefined)
  }
  const submitForm = (data: TaskInput) => {
    if (editingTask) updateTask(editingTask.id, data)
    else {
      const row = addTask(data)
      toast({
        message: `Task added: ${row.title}`,
        action: {
          label: 'Undo',
          onClick: () => {
            if (!undoAddTask(row))
              toast({ message: `Kept "${row.title}" because it changed after you added it` })
          },
        },
      })
    }
    closeForm()
  }
  const confirmDelete = () => {
    if (deletingTask) {
      const undo = deleteTask(deletingTask.id)
      toast({ message: 'Task deleted', action: { label: 'Undo', onClick: undo } })
    }
    setDeletingTask(null)
  }
  const clearFilters = views.clear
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

  const renderListRow = (task: Task) => (
    <>
      <DoneToggle task={task} onToggle={toggleDone} />
      <button
        type="button"
        onClick={() => openEdit(task)}
        className={`min-w-0 flex-1 line-clamp-2 text-left text-sm sm:line-clamp-none sm:truncate hover:underline ${
          task.status === 'done' ? 'text-muted line-through' : 'text-ink'
        }`}
      >
        {task.title}
      </button>
      <span className="hidden sm:inline">
        <Tag className={taskPriorityTone[task.priority]}>{taskPriorityLabel[task.priority]}</Tag>
      </span>
      <span className="w-24 shrink-0 text-right text-xs">
        <DueDate task={task} />
      </span>
    </>
  )

  const rowActions = (task: Task) => (
    <>
      <button
        type="button"
        aria-label={`Edit task: ${task.title}`}
        onClick={() => openEdit(task)}
        className={iconBtn}
      >
        <Pencil size={14} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={`Delete task: ${task.title}`}
        onClick={() => setDeletingTask(task)}
        className={`${iconBtn} hover:text-bad`}
      >
        <Trash2 size={14} aria-hidden="true" />
      </button>
    </>
  )

  const columns: Column<Task>[] = [
    {
      id: 'name',
      header: 'Name',
      render: (task) => (
        <div className="flex min-w-0 items-center gap-1">
          <DoneToggle task={task} onToggle={toggleDone} />
          <div className="min-w-0">
            <button
              type="button"
              onClick={() => openEdit(task)}
              className={`block max-w-full truncate text-left font-medium hover:underline ${
                task.status === 'done' ? 'text-muted line-through' : 'text-ink'
              }`}
            >
              {task.title}
            </button>
            {task.description && <p className="truncate text-xs text-muted">{task.description}</p>}
          </div>
        </div>
      ),
    },
    {
      id: 'status',
      header: 'Status',
      className: 'w-32',
      render: (task) => (
        <Tag className={taskStatusTone[task.status]}>{taskStatusLabel[task.status]}</Tag>
      ),
    },
    {
      id: 'priority',
      header: 'Priority',
      className: 'w-24',
      render: (task) => (
        <Tag className={taskPriorityTone[task.priority]}>{taskPriorityLabel[task.priority]}</Tag>
      ),
    },
    {
      id: 'category',
      header: 'Category',
      className: 'hidden w-28 lg:table-cell',
      render: (task) => <span className="capitalize text-sec">{task.category}</span>,
    },
    { id: 'due', header: 'Due', className: 'w-32', render: (task) => <DueDate task={task} /> },
  ]

  const renderCard = (task: Task) => (
    <div className="group rounded border border-line bg-card p-2.5 shadow-sm transition-colors hover:bg-hover/40">
      <div className="flex items-start gap-1">
        <DoneToggle task={task} onToggle={toggleDone} />
        <button
          type="button"
          onClick={() => openEdit(task)}
          className={`min-w-0 flex-1 text-left text-sm font-medium leading-snug hover:underline ${
            task.status === 'done' ? 'text-muted line-through' : 'text-ink'
          }`}
        >
          {task.title}
        </button>
        <button
          type="button"
          aria-label={`Delete task: ${task.title}`}
          onClick={() => setDeletingTask(task)}
          className={`${iconBtn} -mr-1 -mt-1 h-7 w-7 hover:text-bad [@media(hover:hover)]:opacity-0 group-hover:opacity-100 focus:opacity-100`}
        >
          <Trash2 size={13} aria-hidden="true" />
        </button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
        <Tag className={taskPriorityTone[task.priority]}>{taskPriorityLabel[task.priority]}</Tag>
        {task.dueDate && <DueDate task={task} />}
      </div>
    </div>
  )

  return (
    <div className="mx-auto max-w-[1100px]">
      <PageHeader
        icon={CheckSquare}
        title="Tasks"
        description="Track your daily, project, and career tasks."
      />

      <div
        role="status"
        aria-live="polite"
        className={loading ? 'py-12 text-sm text-muted' : 'sr-only'}
      >
        {loading ? 'Loading tasks…' : ''}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded border border-bad/30 bg-bad/10 px-3 py-2 text-sm text-bad"
        >
          {error}
        </div>
      )}

      {!loading && tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          description="Add your first task to start tracking what needs to be done."
          action={{ label: 'Add Task', onClick: () => openCreate() }}
          icon={<CheckSquare size={32} />}
        />
      ) : (
        !loading && (
          <>
            <ViewSwitcher mode={view} onChange={setView}>
              <TaskFilters
                filters={filters}
                onChange={views.setFilter}
                showStatus={view !== 'board'}
              />
              <Button variant="primary" size="sm" onClick={() => openCreate()}>
                <Plus size={14} aria-hidden="true" />
                Add Task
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
                <p className="text-sm text-sec">No tasks match these filters.</p>
                <button
                  type="button"
                  className="mt-1 text-sm text-accent hover:underline"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              </div>
            ) : view === 'table' ? (
              <DataTable
                rows={filtered}
                columns={columns}
                getRowId={(t) => t.id}
                label="Task list"
                testId="task-list"
                rowActions={rowActions}
                onAdd={() => openCreate()}
                addLabel="New task"
              />
            ) : view === 'list' ? (
              <ListView
                items={filtered}
                groups={DUE_GROUPS}
                getGroup={(t) => dueGroup(t.dueDate, t.status === 'done', today)}
                getId={(t) => t.id}
                renderRow={renderListRow}
                label="Tasks by due date"
                testId="task-list-view"
              />
            ) : (
              <BoardView
                items={filtered}
                groups={taskStatusOrder.map((s) => ({
                  id: s,
                  label: taskStatusLabel[s],
                  tone: taskStatusTone[s],
                }))}
                getGroup={(t) => t.status}
                getId={(t) => t.id}
                getLabel={(t) => t.title}
                renderCard={renderCard}
                onMoveToGroup={(id, group) => {
                  const task = tasks.find((t) => t.id === id)
                  if (!task) return
                  const status = group as TaskStatus
                  updateTask(id, { status })
                  toast({
                    message: `Moved to ${taskStatusLabel[status]}`,
                    action: {
                      label: 'Undo',
                      onClick: () => updateTask(id, { status: task.status }),
                    },
                  })
                }}
                onAddInGroup={(id) => openCreate(id as TaskStatus)}
                label="Task board"
                testId="task-board"
              />
            )}
          </>
        )
      )}

      <Modal isOpen={formOpen} onClose={closeForm} title={editingTask ? 'Edit Task' : 'New Task'}>
        <TaskForm
          initialTask={editingTask ?? undefined}
          defaultStatus={newStatus}
          onSubmit={submitForm}
          onCancel={closeForm}
        />
      </Modal>

      <TaskPanel id={panel.openId} onClose={panel.close} />

      <ConfirmDialog
        isOpen={!!deletingTask}
        onConfirm={confirmDelete}
        onCancel={() => setDeletingTask(null)}
        title="Delete task"
        message={`Delete "${deletingTask?.title}"?`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}
