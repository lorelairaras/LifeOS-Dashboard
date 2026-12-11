import type { Project, ProjectStatus, ProjectVisibility } from '@/types'
import { DEMO_PROJECTS } from '@/data/mockData'
import { useLocalCollection } from '@/hooks/useLocalCollection'

export type ProjectInput = {
  name: string
  status: ProjectStatus
  visibility: ProjectVisibility
  problemSolved?: string
  techStack: string[]
  keyFeatures?: string
  githubUrl?: string
  liveDemoUrl?: string
  lessonsLearned?: string
  futureImprovements?: string
}

/** Portfolio projects, saved in this browser. */
export function useProjects() {
  const { rows: projects, error, add, update, remove, undoAdd } = useLocalCollection<Project>('projects', DEMO_PROJECTS)
  return { projects, loading: false, error, addProject: add, updateProject: update, deleteProject: remove, undoAddProject: undoAdd }
}
