import SidePanel from '@/components/SidePanel'
import { useToast } from '@/hooks/useToast'
import { revertIfUnchanged } from '@/lib/editUndo'
import type { Project } from '@/types'
import { useProjects, type ProjectInput } from '../hooks/useProjects'
import ProjectForm from './ProjectForm'

/** One project in the side panel (LIFE-PANEL-001). Save keeps the panel open; Undo is guarded. */
export default function ProjectPanel({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { projects, updateProject } = useProjects()
  const toast = useToast()
  const row = id ? projects.find((r) => r.id === id) : undefined

  const save = (data: ProjectInput) => {
    if (!row) return
    const before: Project = row
    updateProject(row.id, data)
    toast({
      message: 'Changes saved',
      action: {
        label: 'Undo',
        onClick: () => updateProject(before.id, revertIfUnchanged(before, data)),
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
      {row ? (
        <ProjectForm key={row.id} initialProject={row} onSubmit={save} onCancel={onClose} />
      ) : (
        <p className="text-sm text-sec">This item no longer exists.</p>
      )}
    </SidePanel>
  )
}
