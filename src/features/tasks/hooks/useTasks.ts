import { useCallback } from 'react'
import type { Task, TaskStatus, TaskPriority, TaskCategory } from '@/types'
import { DEMO_TASKS } from '@/data/mockData'
import { useLocalCollection } from '@/hooks/useLocalCollection'

export type TaskInput = {
  title: string
  description?: string
  status: TaskStatus
  priority: TaskPriority
  category: TaskCategory
  dueDate?: string
  notes?: string
}

/** Tasks, saved in this browser. */
export function useTasks() {
  const { rows: tasks, error, add, update, remove, undoAdd } = useLocalCollection<Task>('tasks', DEMO_TASKS)

  /** Adds a task and returns it (callers use it for Undo). */
  const addTask = useCallback((input: TaskInput): Task => add(input), [add])

  return { tasks, loading: false, error, addTask, updateTask: update, deleteTask: remove, undoAddTask: undoAdd }
}
