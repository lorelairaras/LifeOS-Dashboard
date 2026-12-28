import SidePanel from '@/components/SidePanel'
import { useToast } from '@/hooks/useToast'
import { useFrozenRow } from '@/hooks/useFrozenRow'
import { revertIfUnchanged, UNDO_REFUSED } from '@/lib/editUndo'
import type { Task } from '@/types'
import { useTasks, type TaskInput } from '../hooks/useTasks'
import TaskForm from './TaskForm'

/** One task in the side panel (LIFE-PANEL-001). Save keeps the panel open; Undo is guarded. */
export default function TaskPanel({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { tasks, updateTask } = useTasks()
  const toast = useToast()
  const row = id ? tasks.find((r) => r.id === id) : undefined
  // The form starts from a copy that holds still while the user types (see useFrozenRow).
  const { frozen, formKey, refresh } = useFrozenRow(id, row)

  const save = (data: TaskInput) => {
    if (!row) return
    const before: Task = row
    updateTask(row.id, data)
    toast({
      message: 'Changes saved',
      action: {
        label: 'Undo',
        onClick: () => {
          if (updateTask(before.id, revertIfUnchanged(before, data)))
            refresh(before.id) // show the restored values if this record is still open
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
        <TaskForm key={formKey} initialTask={frozen} onSubmit={save} onCancel={onClose} />
      ) : (
        <p className="text-sm text-sec">This item no longer exists.</p>
      )}
    </SidePanel>
  )
}
