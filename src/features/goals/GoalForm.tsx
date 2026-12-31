import { useId, useState } from 'react'
import { useDraft } from '@/hooks/useDraft'
import { focusFirstInvalid } from '@/lib/formFocus'
import { isRealDay } from '@/lib/demoStore'
import type { Goal, GoalPeriod, GoalStatus } from '@/types'
import FormField from '@/components/FormField'
import Input from '@/components/Input'
import Textarea from '@/components/Textarea'
import Select from '@/components/Select'
import Button from '@/components/Button'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { useProjects } from '@/features/projects/hooks/useProjects'
import { GOAL_STATUS_LABEL, GOAL_STATUS_ORDER } from './goalProgress'
import type { GoalInput } from './useGoals'

const PERIOD_OPTIONS = [
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
  { value: 'year', label: 'Year' },
]

const MIN_DATE = '1900-01-01'
const MAX_DATE = '9999-12-31'

interface LinkOption {
  id: string
  label: string
}

/** A checkbox list of records to link. */
function LinkPicker({
  legend,
  empty,
  options,
  selected,
  onChange,
}: {
  legend: string
  empty: string
  options: LinkOption[]
  selected: string[]
  onChange: (ids: string[]) => void
}) {
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium text-ink">{legend}</legend>
      {options.length === 0 ? (
        <p className="text-sm text-sec">{empty}</p>
      ) : (
        <div className="max-h-44 overflow-y-auto rounded border border-line p-1">
          {options.map((o) => (
            <label
              key={o.id}
              className="flex min-h-[32px] cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm text-ink hover:bg-hover"
            >
              <input
                type="checkbox"
                className="shrink-0 accent-accent"
                checked={selected.includes(o.id)}
                onChange={(e) =>
                  onChange(
                    e.target.checked ? [...selected, o.id] : selected.filter((id) => id !== o.id)
                  )
                }
              />
              <span className="min-w-0 break-words">{o.label}</span>
            </label>
          ))}
        </div>
      )}
    </fieldset>
  )
}

interface GoalFormProps {
  initialGoal?: Goal
  onSubmit: (data: GoalInput) => void
  onCancel: () => void
}

export default function GoalForm({ initialGoal, onSubmit, onCancel }: GoalFormProps) {
  const { tasks } = useTasks()
  const { projects } = useProjects()
  const { form, setForm, submitted } = useDraft({
    title: initialGoal?.title ?? '',
    why: initialGoal?.why ?? '',
    period: (initialGoal?.period ?? 'quarter') as string,
    status: (initialGoal?.status ?? 'active') as string,
    targetDate: initialGoal?.targetDate ?? '',
    taskIds: initialGoal?.taskIds ?? [],
    projectIds: initialGoal?.projectIds ?? [],
  })
  const { title, why, period, status, targetDate, taskIds, projectIds } = form
  const set = (changes: Partial<typeof form>) => setForm((prev) => ({ ...prev, ...changes }))
  const [titleError, setTitleError] = useState<string>()
  const [dateError, setDateError] = useState<string>()
  // The side panel and the Add dialog can be open together, so ids must differ.
  const uid = useId()

  // Finished work is offered only when it is already linked, so the lists stay short.
  const taskOptions = tasks
    .filter(
      (t) => t.status !== 'done' || taskIds.includes(t.id) || initialGoal?.taskIds.includes(t.id)
    )
    .map((t) => ({ id: t.id, label: t.status === 'done' ? `${t.title} (done)` : t.title }))
  const projectOptions = projects
    .filter(
      (p) =>
        p.status !== 'archived' ||
        projectIds.includes(p.id) ||
        initialGoal?.projectIds.includes(p.id)
    )
    .map((p) => ({
      id: p.id,
      label:
        p.status === 'complete' || p.status === 'archived' ? `${p.name} (${p.status})` : p.name,
    }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const badDate =
      targetDate !== '' &&
      (!isRealDay(targetDate) || targetDate < MIN_DATE || targetDate > MAX_DATE)
    if (!title.trim() || badDate) {
      if (!title.trim()) setTitleError('Goal is required.')
      if (badDate) setDateError('Use a year from 1900 to 9999.')
      focusFirstInvalid(e.currentTarget)
      return
    }
    submitted()
    onSubmit({
      title: title.trim(),
      why: why.trim(),
      period: period as GoalPeriod,
      status: status as GoalStatus,
      targetDate: targetDate || null,
      taskIds,
      projectIds,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="space-y-4">
        <FormField label="Goal" htmlFor={`${uid}-title`} error={titleError} required>
          <Input
            id={`${uid}-title`}
            value={title}
            onChange={(e) => {
              set({ title: e.target.value })
              setTitleError(undefined)
            }}
            placeholder="What do you want to be true?"
            error={titleError}
            autoFocus
            aria-required="true"
          />
        </FormField>
        <FormField label="Why it matters" htmlFor={`${uid}-why`}>
          <Textarea id={`${uid}-why`} value={why} onChange={(e) => set({ why: e.target.value })} />
        </FormField>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label="Period" htmlFor={`${uid}-period`}>
            <Select
              id={`${uid}-period`}
              value={period}
              onChange={(e) => set({ period: e.target.value })}
              options={PERIOD_OPTIONS}
            />
          </FormField>
          <FormField label="Status" htmlFor={`${uid}-status`}>
            <Select
              id={`${uid}-status`}
              value={status}
              onChange={(e) => set({ status: e.target.value })}
              options={GOAL_STATUS_ORDER.map((s) => ({ value: s, label: GOAL_STATUS_LABEL[s] }))}
            />
          </FormField>
          <FormField label="Target date" htmlFor={`${uid}-target`} error={dateError}>
            <Input
              id={`${uid}-target`}
              type="date"
              min={MIN_DATE}
              max={MAX_DATE}
              value={targetDate}
              error={dateError}
              onChange={(e) => {
                set({ targetDate: e.target.value })
                setDateError(undefined)
              }}
            />
          </FormField>
        </div>
        <LinkPicker
          legend="Linked tasks"
          empty="No open tasks to link yet."
          options={taskOptions}
          selected={taskIds}
          onChange={(ids) => set({ taskIds: ids })}
        />
        <LinkPicker
          legend="Linked projects"
          empty="No projects to link yet."
          options={projectOptions}
          selected={projectIds}
          onChange={(ids) => set({ projectIds: ids })}
        />
      </div>
      <div className="mt-5 flex justify-end gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="sm">
          {initialGoal ? 'Save Changes' : 'Add Goal'}
        </Button>
      </div>
    </form>
  )
}
