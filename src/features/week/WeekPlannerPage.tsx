import { useMemo, useState } from 'react'
import {
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  Utensils,
  TriangleAlert,
  Check,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeader from '@/components/PageHeader'
import Button from '@/components/Button'
import { useToast } from '@/hooks/useToast'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { useJobs } from '@/features/jobs/hooks/useJobs'
import { useHabits } from '@/features/habits/hooks/useHabits'
import { useFood } from '@/features/food/useFood'
import { localIsoDate } from '@/features/habits/utils/dates'
import type { Task } from '@/types'
import {
  addDays,
  buildWeek,
  dayHeading,
  weekLabel,
  weekStart,
  type PlannerDay,
} from './weekPlanner'

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** Week planner (LIFE-WEEK-001): one week built from Tasks, Job Tracker, Habits and Food. */
export default function WeekPlannerPage() {
  const today = localIsoDate()
  const thisMonday = weekStart(today)
  const [monday, setMonday] = useState(thisMonday)
  const toast = useToast()

  const { tasks, addTask, updateTask, deleteTask } = useTasks()
  const { jobs } = useJobs()
  const { habits, checks, toggleCheck } = useHabits()
  const { meals } = useFood()

  const week = useMemo(
    () => buildWeek({ tasks, jobs, habits, checks, meals }, monday, today),
    [tasks, jobs, habits, checks, meals, monday, today]
  )
  const s = week.summary

  /** Done ⇄ to-do. Undo only reverses this tick while the task still shows its result. */
  const toggleTask = (t: Task) => {
    const before = t.status
    const after = t.status === 'done' ? 'todo' : 'done'
    updateTask(t.id, { status: after })
    toast({
      message: after === 'done' ? `Done: ${t.title}` : `Back to to-do: ${t.title}`,
      action: {
        label: 'Undo',
        onClick: () =>
          updateTask(t.id, (cur) => (cur.status === after ? { status: before } : null)),
      },
    })
  }

  const quickAdd = (date: string, title: string) => {
    const added = addTask({
      title,
      status: 'todo',
      priority: 'medium',
      category: 'general',
      dueDate: date,
    })
    toast({
      message: `Added ${title} for ${dayHeading(date)}`,
      action: { label: 'Undo', onClick: () => deleteTask(added.id) },
    })
  }

  return (
    <div className="mx-auto max-w-[1280px]">
      <PageHeader
        icon={CalendarRange}
        title="Week"
        description="Your week from Tasks, Job Tracker, Habits and Food in one view."
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-base font-semibold text-ink" aria-live="polite">
          {weekLabel(monday)}
        </h2>
        <button
          type="button"
          onClick={() => setMonday(addDays(monday, -7))}
          aria-label="Previous week"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-card text-sec hover:bg-hover hover:text-ink"
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <Button
          variant="secondary"
          onClick={() => setMonday(thisMonday)}
          disabled={monday === thisMonday}
        >
          This week
        </Button>
        <button
          type="button"
          onClick={() => setMonday(addDays(monday, 7))}
          aria-label="Next week"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-card text-sec hover:bg-hover hover:text-ink"
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>

      <p className="mb-4 text-sm text-sec" data-testid="week-summary">
        {s.tasksDone} of {plural(s.tasksDue, 'task')} done · {s.checkIns} of {s.checkInsPossible}{' '}
        habit check-ins · {plural(s.followUps, 'follow-up')} · {plural(s.meals, 'meal')} logged
      </p>

      {week.overdue.length > 0 && (
        <section
          aria-label="Overdue"
          className="mb-4 rounded-panel border border-bad/30 bg-bad/5 px-4 py-3"
        >
          <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-bad">
            <TriangleAlert size={15} aria-hidden="true" />
            Overdue from earlier weeks
          </h3>
          <ul className="space-y-1">
            {week.overdue.map((t) => (
              <TaskRow
                key={t.id}
                task={t}
                onToggle={toggleTask}
                note={dayHeading(t.dueDate!.slice(0, 10))}
              />
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-7">
        {week.days.map((day) => (
          <DayColumn
            key={day.date}
            day={day}
            habits={habits}
            onToggleTask={toggleTask}
            onToggleHabit={(id) => toggleCheck(id, day.date)}
            onAdd={(title) => quickAdd(day.date, title)}
          />
        ))}
      </div>
    </div>
  )
}

function TaskRow({
  task,
  onToggle,
  note,
}: {
  task: Task
  onToggle: (t: Task) => void
  note?: string
}) {
  const done = task.status === 'done'
  return (
    <li className="flex items-start gap-2 text-sm">
      <input
        type="checkbox"
        checked={done}
        onChange={() => onToggle(task)}
        aria-label={`Done: ${task.title}`}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[rgb(var(--c-accent))]"
      />
      <span className={`min-w-0 break-words ${done ? 'text-muted line-through' : 'text-ink'}`}>
        {task.title}
        {note && <span className="ml-1.5 text-xs text-muted">({note})</span>}
      </span>
    </li>
  )
}

function DayColumn({
  day,
  habits,
  onToggleTask,
  onToggleHabit,
  onAdd,
}: {
  day: PlannerDay
  habits: { id: string; name: string }[]
  onToggleTask: (t: Task) => void
  onToggleHabit: (habitId: string) => void
  onAdd: (title: string) => void
}) {
  const [draft, setDraft] = useState('')
  const heading = dayHeading(day.date)
  const empty = !day.tasks.length && !day.followUps.length && !day.meals.length

  return (
    <section
      aria-label={day.isToday ? `${heading}, today` : heading}
      className={`flex min-w-0 flex-col rounded-panel border bg-card p-3 ${
        day.isToday ? 'border-accent' : 'border-line'
      }`}
    >
      <h3 className="mb-2 flex items-baseline justify-between gap-2 text-sm font-semibold text-ink">
        {heading}
        {day.isToday && <span className="text-xs font-medium text-accent">Today</span>}
      </h3>

      {day.tasks.length > 0 && (
        <ul className="mb-2 space-y-1" aria-label="Tasks due">
          {day.tasks.map((t) => (
            <TaskRow key={t.id} task={t} onToggle={onToggleTask} />
          ))}
        </ul>
      )}

      {day.followUps.length > 0 && (
        <ul className="mb-2 space-y-1" aria-label="Job follow-ups">
          {day.followUps.map((j) => (
            <li key={j.id} className="flex items-start gap-1.5 text-sm text-ink">
              <Briefcase size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-dusk" />
              <Link to="/dashboard/jobs" className="min-w-0 break-words hover:text-accent">
                Follow up: {j.company}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {day.meals.length > 0 && (
        <ul className="mb-2 space-y-0.5" aria-label="Meals">
          {day.meals.map((m) => (
            <li key={m.id} className="flex items-start gap-1.5 text-xs text-sec">
              <Utensils size={12} aria-hidden="true" className="mt-0.5 shrink-0 text-muted" />
              <span className="min-w-0 break-words">
                <span className="capitalize">{m.meal}</span>: {m.what}
              </span>
            </li>
          ))}
        </ul>
      )}

      {empty && <p className="mb-2 text-xs text-muted">Nothing planned.</p>}

      {habits.length > 0 && (
        <div className="mb-2 mt-auto flex flex-wrap gap-1" role="group" aria-label="Habits">
          {habits.map((h) => {
            const on = day.checked.has(h.id)
            return (
              <button
                key={h.id}
                type="button"
                aria-pressed={on}
                disabled={day.isFuture}
                onClick={() => onToggleHabit(h.id)}
                title={day.isFuture ? 'Habits can be ticked on the day' : undefined}
                className={`inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  on ? 'border-accent bg-mist text-ink' : 'border-line text-sec hover:bg-hover'
                }`}
              >
                {on && <Check size={11} aria-hidden="true" />}
                <span className="truncate">{h.name}</span>
              </button>
            )
          })}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          const title = draft.trim()
          if (!title) return
          onAdd(title)
          setDraft('')
        }}
      >
        <label className="sr-only" htmlFor={`add-${day.date}`}>
          Add a task for {heading}
        </label>
        <input
          id={`add-${day.date}`}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="+ Add a task"
          className="h-8 w-full rounded-md border border-transparent bg-transparent px-2 text-sm text-ink placeholder:text-muted hover:border-line focus:border-accent"
        />
      </form>
    </section>
  )
}
