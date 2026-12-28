import SidePanel from '@/components/SidePanel'
import { usePanelEdit } from '@/hooks/usePanelEdit'
import type { Goal } from '@/types'
import { useGoals, type GoalInput } from './useGoals'
import GoalForm from './GoalForm'

const LINK_LISTS = ['taskIds', 'projectIds'] as const

/** One goal in the side panel (LIFE-PANEL-001). Save keeps the panel open; Undo is guarded. */
export default function GoalPanel({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { goals, updateGoal } = useGoals()
  const row = id ? goals.find((r) => r.id === id) : undefined
  const { frozen, formKey, save } = usePanelEdit<Goal, GoalInput>(id, row, updateGoal, LINK_LISTS)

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
