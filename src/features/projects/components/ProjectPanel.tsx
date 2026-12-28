import SidePanel from '@/components/SidePanel'
import { usePanelEdit } from '@/hooks/usePanelEdit'
import type { Project } from '@/types'
import { useProjects, type ProjectInput } from '../hooks/useProjects'
import ProjectForm from './ProjectForm'

/** One project in the side panel (LIFE-PANEL-001). Save keeps the panel open; Undo is guarded. */
export default function ProjectPanel({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { projects, updateProject } = useProjects()
  const row = id ? projects.find((r) => r.id === id) : undefined
  const { frozen, formKey, save } = usePanelEdit<Project, ProjectInput>(id, row, updateProject)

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
