import { useState } from 'react'
import { CalendarCheck, CheckSquare, Sparkles, Briefcase, Wallet, FolderKanban } from 'lucide-react'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { usePrompts } from '@/features/prompts/hooks/usePrompts'
import { useJobs } from '@/features/jobs/hooks/useJobs'
import { useBudget } from '@/features/budget/hooks/useBudget'
import { useProjects } from '@/features/projects/hooks/useProjects'
import { UNDO_REFUSED } from '@/lib/editUndo'
import { readSavedText, useSavedText, writeSavedText } from '@/hooks/useSavedText'
import { useToast } from '@/hooks/useToast'
import { calculateTotals, formatCurrency, filterCurrentMonth } from '@/utils/budgetUtils'

const NEXT_FOCUS_KEY = 'lifeos:next-week-focus'
const WORKED_KEY = 'lifeos:weekly-worked'
const DRAINED_KEY = 'lifeos:weekly-drained'

function daysAgo(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d
}

export default function WeeklyReviewPage() {
  const { tasks } = useTasks()
  const { prompts } = usePrompts()
  const { jobs } = useJobs()
  const { entries: budgetEntries } = useBudget()
  const { projects } = useProjects()

  const toast = useToast()
  const saved: Record<string, string> = {
    [NEXT_FOCUS_KEY]: useSavedText(NEXT_FOCUS_KEY),
    [WORKED_KEY]: useSavedText(WORKED_KEY),
    [DRAINED_KEY]: useSavedText(DRAINED_KEY),
  }
  // Only answers typed here, each with the saved answer it started from.
  const [edits, setEdits] = useState<Record<string, { from: string; text: string }>>({})
  const answer = (key: string) => edits[key]?.text ?? saved[key]
  const type = (key: string, text: string) =>
    setEdits((prev) => ({ ...prev, [key]: { from: prev[key]?.from ?? saved[key], text } }))
  const [failed, setFailed] = useState(false)
  const [closed, setClosed] = useState(false)

  const weekStart = daysAgo(7)

  const tasksCompletedThisWeek = tasks.filter(
    (t) => t.status === 'done' && new Date(t.updatedAt) >= weekStart
  ).length

  const promptsThisWeek = prompts.filter((p) => new Date(p.createdAt) >= weekStart).length

  const jobsAppliedThisWeek = jobs.filter(
    (j) => j.dateApplied && new Date(j.dateApplied) >= weekStart
  ).length

  const monthEntries = filterCurrentMonth(budgetEntries)
  const { balance } = calculateTotals(monthEntries)

  const projectsUpdatedThisWeek = projects.filter((p) => new Date(p.updatedAt) >= weekStart).length

  const summaryCards = [
    {
      label: 'Tasks Completed',
      value: tasksCompletedThisWeek,
      icon: CheckSquare,
      color: 'text-ro-pink',
    },
    { label: 'Prompts Written', value: promptsThisWeek, icon: Sparkles, color: 'text-ro-oracle' },
    { label: 'Jobs Applied', value: jobsAppliedThisWeek, icon: Briefcase, color: 'text-ro-bloom' },
    {
      label: 'Monthly Balance',
      value: formatCurrency(balance),
      icon: Wallet,
      color: 'text-ro-gold',
    },
    {
      label: 'Projects Updated',
      value: projectsUpdatedThisWeek,
      icon: FolderKanban,
      color: 'text-ro-success',
    },
  ]

  function handleClose() {
    const replaced: [string, string][] = []
    const offerReplaced = () => {
      if (replaced.length)
        toast({
          message: 'Your answers were saved. The same answers were also changed in another tab.',
          important: true,
          action: {
            label: 'Use the other version',
            onClick: () => {
              const mine = replaced.map(([key, text]) => [key, text, readSavedText(key)] as const)
              const put = (all: [string, string][]) =>
                all.map(([key, text]) => writeSavedText(key, text)).every(Boolean)
              if (!put(replaced)) {
                // Some may have been stored: put your own answers back before offering again.
                put(mine.map(([key, , text]) => [key, text]))
                toast({ message: 'Not stored: this browser refused to save' })
                offerReplaced()
                return
              }
              const undo = () => {
                // Answers an earlier try already put back are done.
                const todo = mine.filter(([key, , text]) => readSavedText(key) !== text)
                const still = todo.filter(([key, other]) => readSavedText(key) === other)
                if (!put(still.map(([key, , text]) => [key, text])))
                  toast({
                    message: 'Not undone: this browser refused to save',
                    important: true,
                    action: { label: 'Undo', onClick: undo },
                  })
                else if (still.length < todo.length) toast({ message: UNDO_REFUSED })
              }
              toast({
                message: 'Showing the other version',
                action: { label: 'Undo', onClick: undo },
              })
            },
          },
        })
    }
    const unsaved = { ...edits }
    for (const [key, { from, text }] of Object.entries(edits)) {
      delete unsaved[key]
      if (text === from) continue
      const latest = readSavedText(key)
      if (!writeSavedText(key, text)) {
        // Keep what was not stored; answers already stored are no longer edits.
        setEdits({ ...unsaved, [key]: { from, text } })
        setFailed(true)
        offerReplaced()
        return
      }
      if (latest !== from && latest !== text) replaced.push([key, latest])
    }
    setFailed(false)
    setEdits({})
    setClosed(true)
    offerReplaced()
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <CalendarCheck size={16} className="text-ro-bloom" aria-hidden="true" />
          <h1 className="font-display text-2xl font-semibold text-ro-pri">Weekly Review</h1>
        </div>
        <p className="mt-1 text-sm text-ro-muted">Look back at the last 7 days, plan the next</p>
      </div>

      {closed ? (
        <div className="ro-card p-8 text-center">
          <p className="font-display text-xl text-ro-pri">Your weekly review is saved.</p>
          <p className="mt-2 text-sm text-ro-sec">See you next week.</p>
          <button
            type="button"
            onClick={() => setClosed(false)}
            className="mt-6 text-xs text-ro-muted underline underline-offset-2 hover:text-ro-pink"
          >
            Reopen
          </button>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <section aria-labelledby="summary-heading">
            <h2 id="summary-heading" className="mb-3 text-xs font-bold text-ro-pink">
              This Week
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {summaryCards.map(({ label, value, icon: Icon, color }) => (
                <div key={label} className="ro-card flex items-center gap-3 p-4">
                  <Icon size={16} className={color} aria-hidden="true" />
                  <div>
                    <p className="text-xs text-ro-muted">{label}</p>
                    <p className="text-lg font-bold text-ro-pri">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Reflection fields */}
          <div className="ro-card divide-y divide-ro-pink/8">
            {/* What worked */}
            <div className="p-5">
              <label htmlFor="what-worked" className="mb-2 block text-xs font-bold text-ro-success">
                What worked
              </label>
              <textarea
                id="what-worked"
                value={answer(WORKED_KEY)}
                onChange={(e) => type(WORKED_KEY, e.target.value)}
                placeholder="Wins, breakthroughs, good habits…"
                rows={3}
                className="w-full resize-none bg-transparent text-sm leading-relaxed text-ro-sec placeholder-ro-muted outline-none"
              />
            </div>

            {/* What drained */}
            <div className="p-5">
              <label htmlFor="what-drained" className="mb-2 block text-xs font-bold text-ro-danger">
                What drained me
              </label>
              <textarea
                id="what-drained"
                value={answer(DRAINED_KEY)}
                onChange={(e) => type(DRAINED_KEY, e.target.value)}
                placeholder="Blockers, distractions, things to drop…"
                rows={3}
                className="w-full resize-none bg-transparent text-sm leading-relaxed text-ro-sec placeholder-ro-muted outline-none"
              />
            </div>

            {/* Next week focus */}
            <div className="p-5">
              <label htmlFor="next-focus" className="mb-2 block text-xs font-bold text-ro-pink">
                Next week's focus
              </label>
              <input
                id="next-focus"
                type="text"
                value={answer(NEXT_FOCUS_KEY)}
                onChange={(e) => type(NEXT_FOCUS_KEY, e.target.value)}
                placeholder="One thing to focus on next week…"
                className="w-full bg-transparent font-display text-base font-medium text-ro-pri placeholder-ro-muted outline-none"
              />
            </div>
          </div>

          {failed && (
            <p role="alert" className="text-sm text-bad">
              Not saved: this browser refused to store it. Storage may be full or blocked. Your
              answers are still here, so you can copy them.
            </p>
          )}

          {/* Save weekly review */}
          <button
            type="button"
            onClick={handleClose}
            className="w-full rounded-panel border border-ro-bloom/25 bg-ro-bloom/10 py-3 font-display text-sm font-semibold text-ro-bloom transition-all hover:bg-ro-bloom/20"
          >
            {'Save weekly review'}
          </button>
        </>
      )}
    </div>
  )
}
