import SidePanel from '@/components/SidePanel'
import DeletedNotice from '@/components/DeletedNotice'
import { usePanelEdit } from '@/hooks/usePanelEdit'
import type { JobApplication } from '@/types'
import { useJobs, type JobInput } from '../hooks/useJobs'
import JobForm from './JobForm'

/** One job application in the side panel (LIFE-PANEL-001). Save keeps the panel open; Undo is guarded. */
export default function JobPanel({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { jobs, updateJob } = useJobs()
  const row = id ? jobs.find((r) => r.id === id) : undefined
  const { frozen, deleted, save } = usePanelEdit<JobApplication, JobInput>(id, row, updateJob)
  const shown = row ?? frozen

  return (
    <SidePanel
      open={id !== null}
      title={shown ? `${shown.role} at ${shown.company}` : 'Not found'}
      onClose={onClose}
      recordKey={id ?? undefined}
    >
      {frozen ? (
        <>
          {deleted && <DeletedNotice />}
          <JobForm key={frozen.id} initialJob={frozen} onSubmit={save} onCancel={onClose} />
        </>
      ) : (
        <p className="text-sm text-sec">This item no longer exists.</p>
      )}
    </SidePanel>
  )
}
