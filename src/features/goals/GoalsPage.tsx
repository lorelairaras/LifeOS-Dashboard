import { useRef, useState } from 'react'
import { Pencil, Plus, Target, Trash2 } from 'lucide-react'
import type { Goal, GoalPeriod } from '@/types'
import PageHeader from '@/components/PageHeader'
import EmptyState from '@/components/EmptyState'
import Modal from '@/components/Modal'
import ConfirmDialog from '@/components/ConfirmDialog'
import { usePanelParam } from '@/hooks/usePanelParam'
import { useToast } from '@/hooks/useToast'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { useProjects } from '@/features/projects/hooks/useProjects'
import GoalForm from './GoalForm'
import GoalPanel from './GoalPanel'
import {
  formatDay,
  goalProgress,
  GOAL_STATUS_LABEL,
  GOAL_STATUS_ORDER,
  isGoalLate,
  sortGoals,
} from './goalProgress'
import { useGoals, type GoalInput } from './useGoals'

const PERIOD_LABEL: Record<GoalPeriod, string> = {
  month: 'Month',
  quarter: 'Quarter',
  year: 'Year',
}

const iconBtn =
  'flex h-8 w-8 items-center justify-center rounded text-muted transition-colors hover:bg-hover hover:text-ink'

/** Goals with progress from linked tasks and projects (LIFE-GOALS-001). */
export default function GoalsPage() {
  const toast = useToast()
  const { goals, error, addGoal, deleteGoal, undoAddGoal } = useGoals()
  const { tasks } = useTasks()
  const { projects } = useProjects()
  const panel = usePanelParam()
  const [adding, setAdding] = useState(false)
  const [deleting, setDeleting] = useState<Goal | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  // Adding the first goal, or deleting one, removes the button that had focus. Move focus to
  // Add Goal instead of losing it (WCAG 2.4.3).
  const keepFocus = () =>
    requestAnimationFrame(() => {
      if (document.activeElement === document.body)
        rootRef.current?.querySelector('button')?.focus()
    })

  const handleAdd = (data: GoalInput) => {
    const row = addGoal(data)
    setAdding(false)
    keepFocus()
    toast({
      message: `Goal added: ${row.title}`,
      action: {
        label: 'Undo',
        onClick: () => {
          if (!undoAddGoal(row))
            toast({ message: `Kept "${row.title}" because it changed after you added it` })
        },
      },
    })
  }

  const confirmDelete = () => {
    if (deleting) {
      const undo = deleteGoal(deleting.id)
      toast({ message: 'Goal deleted', action: { label: 'Undo', onClick: undo } })
      keepFocus()
    }
    setDeleting(null)
  }

  const renderGoal = (goal: Goal) => {
    const { done, total, percent } = goalProgress(goal, tasks, projects)
    return (
      <li key={goal.id} className="flex items-start gap-3 border-b border-line py-3.5">
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => panel.open(goal.id)}
            className="block max-w-full break-words text-left font-medium text-ink hover:underline"
          >
            {goal.title}
          </button>
          {goal.why && (
            <p className="mt-0.5 whitespace-pre-line break-words text-sm text-sec">{goal.why}</p>
          )}
          <p className="mt-1 text-[13px] text-muted">
            {PERIOD_LABEL[goal.period]}
            {goal.targetDate && ` · by ${formatDay(goal.targetDate)}`}
            {isGoalLate(goal) && <span className="font-medium text-bad"> · Past target date</span>}
          </p>
          {percent === null ? (
            <p className="mt-2 text-[13px] text-muted">Link tasks or projects to see progress.</p>
          ) : (
            <div className="mt-2 flex items-center gap-3">
              <div
                className="h-1.5 max-w-xs flex-1 overflow-hidden rounded-full bg-hover"
                role="progressbar"
                aria-label={`Progress on ${goal.title}`}
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
              </div>
              <span className="text-[13px] text-sec">
                {done} of {total} done
              </span>
            </div>
          )}
        </div>
        <div className="flex shrink-0">
          <button
            type="button"
            aria-label={`Edit ${goal.title}`}
            onClick={() => panel.open(goal.id)}
            className={iconBtn}
          >
            <Pencil size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={`Delete ${goal.title}`}
            onClick={() => setDeleting(goal)}
            className={`${iconBtn} hover:text-bad`}
          >
            <Trash2 size={14} aria-hidden="true" />
          </button>
        </div>
      </li>
    )
  }

  return (
    <div ref={rootRef} className="mx-auto max-w-[900px]">
      <PageHeader
        icon={Target}
        title="Goals"
        description="What you are working towards, with progress from your tasks and projects."
        action={
          goals.length > 0
            ? {
                label: 'Add Goal',
                onClick: () => setAdding(true),
                icon: <Plus size={14} aria-hidden="true" />,
              }
            : undefined
        }
      />

      {error && (
        <div
          role="alert"
          className="mb-4 rounded border border-bad/30 bg-bad/10 px-3 py-2 text-sm text-bad"
        >
          {error}
        </div>
      )}

      {goals.length === 0 ? (
        <EmptyState
          title="No goals yet"
          description="Add a goal, then link the tasks and projects that move it forward."
          action={{ label: 'Add Goal', onClick: () => setAdding(true) }}
          icon={<Target size={32} />}
        />
      ) : (
        GOAL_STATUS_ORDER.map((status) => {
          const list = sortGoals(goals.filter((g) => g.status === status))
          if (list.length === 0) return null
          return (
            <section key={status} aria-labelledby={`goals-${status}`} className="mb-8">
              <h2
                id={`goals-${status}`}
                className="border-b border-line pb-1.5 text-sm font-semibold text-ink"
              >
                {GOAL_STATUS_LABEL[status]}{' '}
                <span className="font-normal text-muted">{list.length}</span>
              </h2>
              <ul>{list.map(renderGoal)}</ul>
            </section>
          )
        })
      )}

      <Modal isOpen={adding} onClose={() => setAdding(false)} title="Add Goal" maxWidth="max-w-xl">
        <GoalForm onSubmit={handleAdd} onCancel={() => setAdding(false)} />
      </Modal>
      <GoalPanel id={panel.openId} onClose={panel.close} />
      <ConfirmDialog
        isOpen={!!deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
        title="Delete goal"
        message={`Delete "${deleting?.title}"? Linked tasks and projects stay.`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}
