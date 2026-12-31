import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Sun, Check, Plus } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import { useToast } from '@/hooks/useToast'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { useJobs } from '@/features/jobs/hooks/useJobs'
import { useHabits } from '@/features/habits/hooks/useHabits'
import { buildTodayPlan, relativeDayLabel } from '@/features/today/todayPlan'
import { UNDO_REFUSED } from '@/lib/editUndo'
import { useDailyNote, useToday, type NoteChanges } from '@/features/today/useDailyNote'
import type { Task } from '@/types'

const PRIORITY_TONE: Record<Task['priority'], string> = {
  urgent: 'bg-bad/12 text-bad',
  high: 'bg-ochre/12 text-ochre',
  medium: 'bg-hover text-sec',
  low: 'bg-hover text-muted',
}

function Section({
  id,
  title,
  count,
  children,
}: {
  id: string
  title: string
  count?: number
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className="mb-9">
      <h2
        id={id}
        className="mb-2 flex items-baseline gap-2 border-b border-line pb-1.5 text-sm font-semibold text-ink"
      >
        {title}
        {count !== undefined && <span className="text-xs font-normal text-muted">{count}</span>}
      </h2>
      {children}
    </section>
  )
}

export default function TodayRitualPage() {
  const today = useToday()
  const { tasks, addTask, updateTask, error: taskError } = useTasks()
  const toast = useToast()
  // Ticking a task off shows Undo, since the row disappears from Today straight away.
  const completeTask = (t: Task) => {
    const previous = t.status
    updateTask(t.id, { status: 'done' })
    toast({
      message: `Done: ${t.title}`,
      action: { label: 'Undo', onClick: () => updateTask(t.id, { status: previous }) },
    })
  }
  const { jobs } = useJobs()
  const { habits, checks, toggleCheck, error: habitError } = useHabits()
  const [adding, setAdding] = useState(false)
  const { update, error: noteError, ...note } = useDailyNote(today)
  const updateNote = (changes: NoteChanges) => {
    const { replaced: other, unseen } = update(changes)
    if (!unseen) return
    toast({
      message: 'Your text was saved. It was also written in another tab.',
      important: true,
      action: {
        label: 'Use the other version',
        onClick: () => {
          const { replaced: mine } = update(other)
          const undo = () => {
            const keys = Object.keys(other) as (keyof NoteChanges)[]
            const { saved } = update((now) =>
              keys.every((k) => now[k] === other[k]) ? mine : null
            )
            if (!saved) toast({ message: UNDO_REFUSED })
          }
          toast({ message: 'Showing the other version', action: { label: 'Undo', onClick: undo } })
        },
      },
    })
  }
  const [newTask, setNewTask] = useState('')

  const plan = useMemo(() => buildTodayPlan(tasks, jobs, today), [tasks, jobs, today])
  const checkedToday = new Set(checks.filter((c) => c.date === today).map((c) => c.habitId))
  const longDate = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  const taskRow = (t: Task, label?: string) => (
    <li key={t.id} className="flex min-h-[40px] items-center gap-3 border-b border-line py-1.5">
      <button
        type="button"
        onClick={() => completeTask(t)}
        aria-label={`Mark "${t.title}" as done`}
        className="group flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
      >
        <span className="h-[18px] w-[18px] rounded-full border border-muted group-hover:border-sage group-hover:bg-mist" />
      </button>
      <span className="min-w-0 flex-1 truncate text-sm text-ink">{t.title}</span>
      {label && <span className="shrink-0 text-xs text-ochre">{label}</span>}
      <span
        className={`shrink-0 rounded px-1.5 py-px text-[11px] font-medium ${PRIORITY_TONE[t.priority]}`}
      >
        {t.priority}
      </span>
    </li>
  )

  const submitTask = async (e: React.FormEvent) => {
    e.preventDefault()
    const title = newTask.trim()
    if (!title || adding) return
    setAdding(true)
    // Keep the text if saving fails, so nothing typed is lost.
    const saved = await addTask({
      title,
      status: 'todo',
      priority: 'medium',
      category: 'general',
      dueDate: today,
    })
    setAdding(false)
    if (saved) setNewTask('')
  }
  const error = taskError ?? habitError ?? noteError

  const dueCount = plan.overdue.length + plan.dueToday.length

  return (
    <div className="mx-auto max-w-[760px]">
      <PageHeader icon={Sun} title="Today" description={longDate} />

      {error && (
        <p
          role="alert"
          className="mb-6 rounded border border-bad/30 bg-bad/8 px-3 py-2 text-sm text-bad"
        >
          {error}. Please try again.
        </p>
      )}

      <div className="mb-9">
        <label htmlFor="today-focus" className="mb-1 block text-sm text-muted">
          One thing that would make today a good day
        </label>
        <input
          id="today-focus"
          type="text"
          value={note.focus}
          onChange={(e) => updateNote({ focus: e.target.value })}
          placeholder="Write it here"
          className="w-full border-b border-line bg-transparent pb-2 font-display text-2xl text-ink placeholder:text-muted/70 focus:border-sage focus:outline-none"
        />
      </div>

      <Section id="today-tasks" title={dueCount ? 'Due' : 'Tasks'} count={dueCount || undefined}>
        <ul role="list">
          {plan.overdue.map((t) =>
            taskRow(t, `due ${relativeDayLabel(t.dueDate ?? today, today)}`)
          )}
          {plan.dueToday.map((t) => taskRow(t))}
        </ul>
        {dueCount === 0 && (
          <>
            <p className="py-2 text-sm text-sec">
              Nothing is due today.
              {plan.suggested.length > 0 ? ' You could pick up one of these:' : ''}
            </p>
            <ul role="list">{plan.suggested.map((t) => taskRow(t))}</ul>
          </>
        )}
        <form
          onSubmit={(e) => void submitTask(e)}
          className="mt-1 flex items-center gap-3 rounded px-0.5 py-1.5 focus-within:ring-2 focus-within:ring-sage/40"
        >
          <Plus size={16} aria-hidden="true" className="shrink-0 text-muted" />
          <label htmlFor="today-new-task" className="sr-only">
            Add a task for today
          </label>
          <input
            id="today-new-task"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a task for today, then press Enter"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink placeholder:text-muted focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newTask.trim() || adding}
            className="shrink-0 rounded px-2.5 py-1 text-sm font-medium text-accent hover:bg-hover disabled:opacity-0"
          >
            Add
          </button>
        </form>
      </Section>

      <Section id="today-habits" title="Habits">
        {habits.length === 0 ? (
          <p className="py-2 text-sm text-sec">
            No habits yet.{' '}
            <Link to="/dashboard/habits" className="text-accent underline underline-offset-2">
              Add one
            </Link>
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2 pt-1" role="list">
            {habits.map((h) => {
              const done = checkedToday.has(h.id)
              return (
                <li key={h.id}>
                  <button
                    type="button"
                    aria-pressed={done}
                    onClick={() => void toggleCheck(h.id, today)}
                    className={`inline-flex min-h-[36px] items-center gap-2 rounded-full border px-3 text-sm transition-colors ${
                      done
                        ? 'border-sage bg-mist text-accent'
                        : 'border-line text-sec hover:bg-hover hover:text-ink'
                    }`}
                  >
                    {done && <Check size={14} aria-hidden="true" />}
                    {h.name}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </Section>

      {plan.followUps.length > 0 && (
        <Section id="today-followups" title="Follow-ups this week" count={plan.followUps.length}>
          <ul role="list">
            {plan.followUps.map((j) => (
              <li
                key={j.id}
                className="flex min-h-[40px] items-center gap-3 border-b border-line py-1.5 text-sm"
              >
                <span className="min-w-0 flex-1 truncate text-ink">
                  {j.company} <span className="text-muted">· {j.role}</span>
                </span>
                <span
                  className={`shrink-0 text-xs ${(j.followUpDate ?? today).slice(0, 10) <= today ? 'text-ochre' : 'text-muted'}`}
                >
                  {relativeDayLabel(j.followUpDate ?? today, today)}
                </span>
              </li>
            ))}
          </ul>
          <Link
            to="/dashboard/jobs"
            className="mt-2 inline-block text-sm text-accent underline underline-offset-2"
          >
            Open the Job Tracker
          </Link>
        </Section>
      )}

      <Section id="today-reflection" title="End of the day">
        <label htmlFor="today-reflection-input" className="sr-only">
          End of the day reflection
        </label>
        <textarea
          id="today-reflection-input"
          value={note.reflection}
          onChange={(e) => updateNote({ reflection: e.target.value })}
          placeholder="What got done, what’s left, and how did it feel?"
          rows={4}
          className="w-full resize-y rounded border border-line bg-card p-3 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-sage focus:outline-none"
        />
        <p className="mt-1 text-xs text-muted">
          Saved as you type. Tomorrow starts with a fresh page.
        </p>
      </Section>
    </div>
  )
}
