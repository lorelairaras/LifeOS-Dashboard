import SidePanel from '@/components/SidePanel'
import DeletedNotice from '@/components/DeletedNotice'
import { usePanelEdit } from '@/hooks/usePanelEdit'
import type { Task } from '@/types'
import { useTasks, type TaskInput } from '../hooks/useTasks'
import TaskForm from './TaskForm'

/** One task in the side panel (LIFE-PANEL-001). Save keeps the panel open; Undo is guarded. */
export default function TaskPanel({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { tasks, updateTask } = useTasks()
  const row = id ? tasks.find((r) => r.id === id) : undefined
  const { frozen, deleted, save } = usePanelEdit<Task, TaskInput>(id, row, updateTask)
  const shown = row ?? frozen

  return (
    <SidePanel
      open={id !== null}
      title={shown ? shown.title : 'Not found'}
      onClose={onClose}
      recordKey={id ?? undefined}
    >
      {frozen ? (
        <>
          {deleted && <DeletedNotice />}
          <TaskForm key={frozen.id} initialTask={frozen} onSubmit={save} onCancel={onClose} />
        </>
      ) : (
        <p className="text-sm text-sec">This item no longer exists.</p>
      )}
    </SidePanel>
  )
}
