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
  const { rows: tasks, error, add, update, remove, restore } = useLocalCollection<Task>('tasks', DEMO_TASKS)

  const addTask = useCallback((input: TaskInput): boolean => {
    add(input)
    return true
  }, [add])

  const toggleDone = useCallback(
    (id: string) => {
      const task = tasks.find((t) => t.id === id)
      if (task) update(id, { status: task.status === 'done' ? 'todo' : 'done' })
    },
    [tasks, update]
  )

  return { tasks, loading: false, error, addTask, updateTask: update, deleteTask: remove, restoreTask: restore, toggleDone }
}
