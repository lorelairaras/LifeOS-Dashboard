import SidePanel from '@/components/SidePanel'
import { useToast } from '@/hooks/useToast'
import { useFrozenRow } from '@/hooks/useFrozenRow'
import { revertIfUnchanged, UNDO_REFUSED } from '@/lib/editUndo'
import type { JobApplication } from '@/types'
import { useJobs, type JobInput } from '../hooks/useJobs'
import JobForm from './JobForm'

/** One job application in the side panel (LIFE-PANEL-001). Save keeps the panel open; Undo is guarded. */
export default function JobPanel({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { jobs, updateJob } = useJobs()
  const toast = useToast()
  const row = id ? jobs.find((r) => r.id === id) : undefined
  // The form starts from a copy that holds still while the user types (see useFrozenRow).
  const { frozen, formKey, refresh } = useFrozenRow(id, row)

  const save = (data: JobInput) => {
    if (!row) return
    const before: JobApplication = row
    updateJob(row.id, data)
    toast({
      message: 'Changes saved',
      action: {
        label: 'Undo',
        onClick: () => {
          if (updateJob(before.id, revertIfUnchanged(before, data)))
            refresh(before.id) // show the restored values if this record is still open
          else toast({ message: UNDO_REFUSED })
        },
      },
    })
  }

  return (
    <SidePanel
      open={id !== null}
      title={row ? `${row.role} at ${row.company}` : 'Not found'}
      onClose={onClose}
      recordKey={id ?? undefined}
    >
      {row && frozen ? (
        <JobForm key={formKey} initialJob={frozen} onSubmit={save} onCancel={onClose} />
      ) : (
        <p className="text-sm text-sec">This item no longer exists.</p>
      )}
    </SidePanel>
  )
}
