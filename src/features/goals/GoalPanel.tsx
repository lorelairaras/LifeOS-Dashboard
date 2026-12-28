import SidePanel from '@/components/SidePanel'
import { useToast } from '@/hooks/useToast'
import { useFrozenRow } from '@/hooks/useFrozenRow'
import { changedFields, mergeList, revertIfUnchanged, UNDO_REFUSED } from '@/lib/editUndo'
import type { Goal } from '@/types'
import GoalForm from './GoalForm'
import { useGoals, type GoalInput } from './useGoals'

/** Whether two versions of a goal hold the same content (dates of saving are ignored). */
const sameGoal = (a: GoalInput, b: GoalInput) =>
  Object.keys(changedFields(goalFields(a), goalFields(b))).length === 0
const goalFields = ({
  title,
  why,
  period,
  status,
  targetDate,
  taskIds,
  projectIds,
}: GoalInput) => ({
  title,
  why,
  period,
  status,
  targetDate,
  taskIds: [...taskIds].sort(),
  projectIds: [...projectIds].sort(),
})

/** One goal in the side panel (LIFE-PANEL-001). Save keeps the panel open; Undo is guarded. */
export default function GoalPanel({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { goals, updateGoal } = useGoals()
  const toast = useToast()
  const row = id ? goals.find((g) => g.id === id) : undefined
  const { frozen, formKey, refresh, markSaved } = useFrozenRow(id, row)

  const save = (data: GoalInput) => {
    if (!row || !frozen) return
    // Only what was edited here is saved, so changes made in another tab are kept.
    const changed = changedFields<GoalInput>(goalFields(frozen), goalFields(data))
    if (Object.keys(changed).length === 0) {
      const movedOn = row.updatedAt !== frozen.updatedAt && !sameGoal(row, frozen)
      toast({
        message: movedOn ? 'Showing the latest version of this goal' : 'No changes to save',
      })
      if (movedOn) refresh(row.id)
      return
    }
    const before: Goal = row
    for (const key of ['taskIds', 'projectIds'] as const) {
      const edited = changed[key]
      if (edited) changed[key] = mergeList(frozen[key], edited, row[key])
    }
    updateGoal(row.id, changed)
    // The form restarts from the stored goal only when that differs from what it shows.
    if (sameGoal({ ...row, ...changed }, data)) markSaved(changed)
    else refresh(row.id)
    toast({
      message: 'Changes saved',
      action: {
        label: 'Undo',
        onClick: () => {
          if (updateGoal(before.id, revertIfUnchanged(before, changed))) refresh(before.id)
          else toast({ message: UNDO_REFUSED })
        },
      },
    })
  }

  return (
    <SidePanel
      open={id !== null}
      title={row ? row.title : 'Not found'}
      onClose={onClose}
      recordKey={id ?? undefined}
    >
      {row && frozen ? (
        <GoalForm key={formKey} initialGoal={frozen} onSubmit={save} onCancel={onClose} />
      ) : (
        <p className="text-sm text-sec">This item no longer exists.</p>
      )}
    </SidePanel>
  )
}
