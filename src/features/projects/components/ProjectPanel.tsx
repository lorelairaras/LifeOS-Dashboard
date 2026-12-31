import SidePanel from '@/components/SidePanel'
import DeletedNotice from '@/components/DeletedNotice'
import { usePanelEdit } from '@/hooks/usePanelEdit'
import type { Project } from '@/types'
import { useProjects, type ProjectInput } from '../hooks/useProjects'
import ProjectForm from './ProjectForm'

/** One project in the side panel (LIFE-PANEL-001). Save keeps the panel open; Undo is guarded. */
export default function ProjectPanel({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { projects, updateProject } = useProjects()
  const row = id ? projects.find((r) => r.id === id) : undefined
  const { frozen, deleted, save } = usePanelEdit<Project, ProjectInput>(id, row, updateProject)
  const shown = row ?? frozen

  return (
    <SidePanel
      open={id !== null}
      title={shown ? shown.name : 'Not found'}
      onClose={onClose}
      recordKey={id ?? undefined}
    >
      {frozen ? (
        <>
          {deleted && <DeletedNotice />}
          <ProjectForm key={frozen.id} initialProject={frozen} onSubmit={save} onCancel={onClose} />
        </>
      ) : (
        <p className="text-sm text-sec">This item no longer exists.</p>
      )}
    </SidePanel>
  )
}
