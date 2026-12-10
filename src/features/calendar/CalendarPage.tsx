import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  Utensils,
  TriangleAlert,
  Check,
  PanelRight,
} from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { usePanelParam } from '@/hooks/usePanelParam'
import TaskPanel from '@/features/tasks/components/TaskPanel'
import JobPanel from '@/features/jobs/components/JobPanel'
import PageHeader from '@/components/PageHeader'
import Button from '@/components/Button'
import Tabs from '@/components/Tabs'
import { tabPanelProps } from '@/components/tabs.utils'
import { useToast } from '@/hooks/useToast'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { useJobs } from '@/features/jobs/hooks/useJobs'
import { useHabits } from '@/features/habits/hooks/useHabits'
import { useFood } from '@/features/food/useFood'
import { localIsoDate } from '@/features/habits/utils/dates'
import type { Task } from '@/types'
import {
  addDays,
  addMonths,
  buildDays,
  calendarRange,
  dayHeading,
  isIsoDate,
  longDate,
  monthStart,
  type PlannerDay,
  type PlannerInput,
  type PlannerWeek,
} from './weekPlanner'

type View = 'month' | 'week' | 'day'
const VIEWS: { id: View; label: string }[] = [
  { id: 'month', label: 'Month' },
  { id: 'week', label: 'Week' },
  { id: 'day', label: 'Day' },
]
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const UNIT: Record<View, string> = { month: 'month', week: 'week', day: 'day' }

/** Opens a task or an application in the side panel on this page (LIFE-PANEL-001, FR-PANEL-07). */
const PanelOpeners = createContext<{ task: (id: string) => void; job: (id: string) => void }>({
  task: () => {},
  job: () => {},
})

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/**
 * Calendar (LIFE-WEEK-001 v0.2): month, week and day views built from Tasks, Job Tracker,
 * Habits and Food. The view and date live in the address (?view=&date=) so a month cell can
 * open its day and Back works.
 */
export default function CalendarPage() {
  const today = localIsoDate()
  const [params, setParams] = useSearchParams()
  const rawView = params.get('view')
  const view: View = rawView === 'month' || rawView === 'day' ? rawView : 'week'
  const rawDate = params.get('date')
  const date = isIsoDate(rawDate) ? rawDate : today
  const toast = useToast()
  // One panel at a time: `?open=task:<id>` or `?open=job:<id>`.
  const panel = usePanelParam()
  const openers = useMemo(
    () => ({
      task: (id: string) => panel.open(`task:${id}`),
      job: (id: string) => panel.open(`job:${id}`),
    }),
    [panel]
  )
  const [openKind, openRecord] = (panel.openId ?? '').split(':')
  const openTaskId = openKind === 'task' && openRecord ? openRecord : null
  const openJobId = openKind === 'job' && openRecord ? openRecord : null

  // After a control that disappears or disables itself (a month cell, Today), focus moves to the
  // panel so keyboard and screen-reader users do not land back at the top of the page.
  const panelRef = useRef<HTMLDivElement>(null)
  const [focusPanel, setFocusPanel] = useState(false)
  useEffect(() => {
    if (!focusPanel) return
    panelRef.current?.focus()
    setFocusPanel(false)
  }, [focusPanel, view, date])

  const go = (next: { view?: View; date?: string }, moveFocus = false) => {
    // Keeps other parameters, so an open side panel stays open while you move around.
    setParams((prev) => {
      const p = new URLSearchParams(prev)
      p.set('view', next.view ?? view)
      p.set('date', next.date ?? date)
      return p
    })
    if (moveFocus) setFocusPanel(true)
  }

  const { tasks, addTask, updateTask, deleteTask } = useTasks()
  const tasksRef = useRef(tasks)
  tasksRef.current = tasks
  const { jobs } = useJobs()
  const { habits, checks, toggleCheck } = useHabits()
  const { meals } = useFood()
  const input: PlannerInput = useMemo(
    () => ({ tasks, jobs, habits, checks, meals }),
    [tasks, jobs, habits, checks, meals]
  )

  const { shown, counted, label } = useMemo(() => calendarRange(view, date), [view, date])

  const grid = useMemo(() => buildDays(input, shown, today), [input, shown, today])
  const range = useMemo(() => buildDays(input, counted, today), [input, counted, today])
  const s = range.summary

  const step = (dir: 1 | -1) => {
    if (view === 'month') go({ date: addMonths(date, dir) })
    else go({ date: addDays(date, view === 'week' ? 7 * dir : dir) })
  }
  const showsToday = counted.includes(today)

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

  const quickAdd = (day: string, title: string) => {
    const added = addTask({
      title,
      status: 'todo',
      priority: 'medium',
      category: 'general',
      dueDate: day,
    })
    toast({
      message: `Added ${title} for ${dayHeading(day)}`,
      action: {
        label: 'Undo',
        // Only while the task is exactly as added: a later tick or edit is not thrown away.
        onClick: () => {
          const now = tasksRef.current.find((t) => t.id === added.id)
          if (now && now.updatedAt === added.updatedAt && now.status === added.status)
            deleteTask(added.id)
        },
      },
    })
  }

  const dayProps = (day: PlannerDay) => ({
    day,
    habits,
    onToggleTask: toggleTask,
    onToggleHabit: (id: string) => toggleCheck(id, day.date),
    onAdd: (title: string) => quickAdd(day.date, title),
  })

  return (
    <PanelOpeners.Provider value={openers}>
      <div className="mx-auto max-w-[1280px]">
        <PageHeader
          icon={CalendarDays}
          title="Calendar"
          description="Your month, week and day from Tasks, Job Tracker, Habits and Food."
        />

        <Tabs
          tabs={VIEWS}
          value={view}
          onChange={(v) => go({ view: v })}
          label="Calendar view"
          idBase="cal"
        >
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label={`Previous ${UNIT[view]}`}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-card text-sec hover:bg-hover hover:text-ink"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <Button
            variant="secondary"
            onClick={() => go({ date: today }, true)}
            disabled={showsToday}
          >
            Today
          </Button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label={`Next ${UNIT[view]}`}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-card text-sec hover:bg-hover hover:text-ink"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </Tabs>

        <div
          {...tabPanelProps('cal', view)}
          ref={panelRef}
          className="rounded-panel outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <h2 className="mb-1 text-base font-semibold text-ink" aria-live="polite">
            {label}
          </h2>
          <p className="mb-4 text-sm text-sec" data-testid="calendar-summary">
            {s.tasksDone} of {plural(s.tasksDue, 'task')} done · {s.checkIns} of{' '}
            {s.checkInsPossible} habit check-ins · {plural(s.followUps, 'follow-up')} ·{' '}
            {plural(s.meals, 'meal')} logged
          </p>

          {/* Overdue starts before the first day on screen, so a month grid's padding days are not listed twice. */}
          <Overdue week={grid} onToggle={toggleTask} />

          {view === 'month' && (
            <MonthGrid
              days={grid.days}
              month={monthStart(date).slice(0, 7)}
              onOpen={(d) => go({ view: 'day', date: d }, true)}
            />
          )}
          {view === 'week' && (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-7">
              {grid.days.map((day) => (
                <DayColumn key={day.date} {...dayProps(day)} />
              ))}
            </div>
          )}
          {view === 'day' && (
            <div className="max-w-2xl">
              <DayColumn {...dayProps(grid.days[0])} large />
            </div>
          )}
        </div>

        <TaskPanel id={openTaskId} onClose={panel.close} />
        <JobPanel id={openJobId} onClose={panel.close} />
      </div>
    </PanelOpeners.Provider>
  )
}

function Overdue({ week, onToggle }: { week: PlannerWeek; onToggle: (t: Task) => void }) {
  if (!week.overdue.length) return null
  return (
    <section
      aria-label="Overdue"
      className="mb-4 rounded-panel border border-bad/30 bg-bad/5 px-4 py-3"
    >
      <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-bad">
        <TriangleAlert size={15} aria-hidden="true" />
        Overdue from earlier
      </h3>
      <ul className="space-y-1">
        {week.overdue.map((t) => (
          <TaskRow
            key={t.id}
            task={t}
            onToggle={onToggle}
            note={dayHeading(t.dueDate!.slice(0, 10))}
          />
        ))}
      </ul>
    </section>
  )
}

/** Month at a glance: whole weeks, Monday first. Each day opens the day view. */
function MonthGrid({
  days,
  month,
  onOpen,
}: {
  days: PlannerDay[]
  month: string
  onOpen: (date: string) => void
}) {
  return (
    <div className="overflow-hidden rounded-panel border border-line bg-card">
      <div className="grid grid-cols-7 border-b border-line" aria-hidden="true">
        {WEEKDAYS.map((w) => (
          <div
            key={w}
            className="px-1 py-1.5 text-center text-xs font-medium text-muted sm:px-2 sm:text-left"
          >
            <span className="sm:hidden">{w.slice(0, 2)}</span>
            <span className="hidden sm:inline">{w}</span>
          </div>
        ))}
      </div>
      <ol className="grid grid-cols-7" aria-label="Days">
        {days.map((day) => {
          const inMonth = day.date.startsWith(month)
          const open = day.tasks.filter((t) => t.status !== 'done').length
          const items = [
            ...day.tasks.map((t) => ({ id: t.id, text: t.title, done: t.status === 'done' })),
            ...day.followUps.map((j) => ({
              id: j.id,
              text: `Follow up: ${j.company}`,
              done: false,
            })),
          ]
          const parts = [
            day.tasks.length && plural(day.tasks.length, 'task'),
            day.followUps.length && plural(day.followUps.length, 'follow-up'),
            day.checked.size && plural(day.checked.size, 'habit check-in'),
            day.meals.length && plural(day.meals.length, 'meal'),
          ].filter(Boolean)
          const name = `${longDate(day.date)}${day.isToday ? ', today' : ''}: ${
            parts.length ? parts.join(', ') : 'nothing planned'
          }`
          return (
            <li
              key={day.date}
              className="min-w-0 border-b border-r border-line [&:nth-child(7n)]:border-r-0"
            >
              <button
                type="button"
                onClick={() => onOpen(day.date)}
                aria-label={name}
                className={`flex h-full min-h-[56px] w-full flex-col items-stretch gap-0.5 p-1 text-left hover:bg-hover sm:min-h-[104px] sm:p-1.5 ${
                  inMonth ? '' : 'bg-paper/60'
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center self-center rounded-full text-xs tabular-nums sm:self-start ${
                    day.isToday
                      ? 'bg-accent font-semibold text-on-accent'
                      : inMonth
                        ? 'text-ink'
                        : 'text-muted'
                  }`}
                >
                  {Number(day.date.slice(8))}
                </span>
                {/* Phones: one dot per kind of entry. Wider: the first entries by name. */}
                <span className="flex justify-center gap-0.5 sm:hidden" aria-hidden="true">
                  {open > 0 && <i className="h-1.5 w-1.5 rounded-full bg-accent" />}
                  {day.followUps.length > 0 && <i className="h-1.5 w-1.5 bg-dusk" />}
                  {day.meals.length > 0 && (
                    <i className="h-1.5 w-1.5 rounded-full border border-muted" />
                  )}
                </span>
                <span className="hidden min-w-0 flex-col gap-0.5 sm:flex" aria-hidden="true">
                  {items.slice(0, 3).map((it) => (
                    <span
                      key={it.id}
                      className={`truncate rounded bg-mist px-1 text-[11px] leading-4 ${
                        it.done ? 'text-muted line-through' : 'text-ink'
                      }`}
                    >
                      {it.text}
                    </span>
                  ))}
                  {items.length > 3 && (
                    <span className="px-1 text-[11px] text-muted">+{items.length - 3} more</span>
                  )}
                  {day.meals.length > 0 && (
                    <span className="flex items-center gap-1 px-1 text-[11px] text-muted">
                      <Utensils size={10} />
                      {day.meals.length}
                    </span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      {/* Phones show marks instead of names; the shapes differ as well as the colours (WCAG 1.4.1). */}
      <p className="flex flex-wrap gap-x-3 gap-y-1 border-t border-line px-2 py-1.5 text-[11px] text-sec sm:hidden">
        <span className="flex items-center gap-1">
          <i className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" /> Open task
        </span>
        <span className="flex items-center gap-1">
          <i className="h-1.5 w-1.5 bg-dusk" aria-hidden="true" /> Follow-up
        </span>
        <span className="flex items-center gap-1">
          <i className="h-1.5 w-1.5 rounded-full border border-muted" aria-hidden="true" /> Meal
        </span>
      </p>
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
  const open = useContext(PanelOpeners)
  return (
    // The title is the checkbox's label, so the row is a large touch target (WCAG 2.5.8).
    <li className="flex items-start gap-1 text-sm">
      <label className="flex min-h-6 min-w-0 flex-1 cursor-pointer items-start gap-2">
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
      </label>
      <button
        type="button"
        onClick={() => open.task(task.id)}
        aria-label={`Details: ${task.title}`}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted hover:bg-hover hover:text-ink"
      >
        <PanelRight size={14} aria-hidden="true" />
      </button>
    </li>
  )
}

function DayColumn({
  day,
  habits,
  onToggleTask,
  onToggleHabit,
  onAdd,
  large = false,
}: {
  day: PlannerDay
  habits: { id: string; name: string }[]
  onToggleTask: (t: Task) => void
  onToggleHabit: (habitId: string) => void
  onAdd: (title: string) => void
  large?: boolean
}) {
  const [draft, setDraft] = useState('')
  const heading = dayHeading(day.date)
  const empty = !day.tasks.length && !day.followUps.length && !day.meals.length

  return (
    <section
      aria-label={day.isToday ? `${heading}, today` : heading}
      className={`flex min-w-0 flex-col rounded-panel border bg-card ${large ? 'p-5' : 'p-3'} ${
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
              <FollowUpButton id={j.id} company={j.company} />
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
                className={`inline-flex min-h-6 max-w-full items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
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

function FollowUpButton({ id, company }: { id: string; company: string }) {
  const open = useContext(PanelOpeners)
  return (
    <button
      type="button"
      onClick={() => open.job(id)}
      className="min-h-6 min-w-0 break-words text-left hover:text-accent hover:underline"
    >
      Follow up: {company}
    </button>
  )
}
