import type { JobApplication, ApplicationStatus, JobType } from '@/types'
import { DEMO_JOBS } from '@/data/mockData'
import { useLocalCollection } from '@/hooks/useLocalCollection'

export type JobInput = {
  company: string
  role: string
  location?: string
  jobType?: JobType
  status: ApplicationStatus
  jobUrl?: string
  notes?: string
  dateApplied?: string
  followUpDate?: string
}

/** Job applications, saved in this browser. */
export function useJobs() {
  const { rows: jobs, error, add, update, remove, undoAdd } = useLocalCollection<JobApplication>('jobs', DEMO_JOBS)
  return { jobs, loading: false, error, addJob: add, updateJob: update, deleteJob: remove, undoAddJob: undoAdd }
}
