import SidePanel from '@/components/SidePanel'
import { useToast } from '@/hooks/useToast'
import { useFrozenRow } from '@/hooks/useFrozenRow'
import { revertIfUnchanged } from '@/lib/editUndo'
import type { Project } from '@/types'
import { useProjects, type ProjectInput } from '../hooks/useProjects'
import ProjectForm from './ProjectForm'

/** One project in the side panel (LIFE-PANEL-001). Save keeps the panel open; Undo is guarded. */
export default function ProjectPanel({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { projects, updateProject } = useProjects()
  const toast = useToast()
  const row = id ? projects.find((r) => r.id === id) : undefined
  // The form starts from a copy that holds still while the user types (see useFrozenRow).
  const { frozen, formKey, refresh } = useFrozenRow(id, row)

  const save = (data: ProjectInput) => {
    if (!row) return
    const before: Project = row
    updateProject(row.id, data)
    toast({
      message: 'Changes saved',
      action: {
        label: 'Undo',
        onClick: () => {
          updateProject(before.id, revertIfUnchanged(before, data))
          refresh() // show the restored values if this record is still open
        },
      },
    })
  }

  return (
    <SidePanel
      open={id !== null}
      title={row ? row.name : 'Not found'}
      onClose={onClose}
      recordKey={id ?? undefined}
    >
      {row && frozen ? (
        <ProjectForm key={formKey} initialProject={frozen} onSubmit={save} onCancel={onClose} />
      ) : (
        <p className="text-sm text-sec">This item no longer exists.</p>
      )}
    </SidePanel>
  )
}
