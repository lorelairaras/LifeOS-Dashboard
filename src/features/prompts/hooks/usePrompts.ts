import { useCallback } from 'react'
import type { Prompt, PromptCategory } from '@/types'
import { DEMO_PROMPTS } from '@/data/mockData'
import { useLocalCollection } from '@/hooks/useLocalCollection'

export type PromptInput = {
  title: string
  body: string
  category: PromptCategory
  useCase?: string
  tags: string[]
}

/** Prompt library, saved in this browser. */
export function usePrompts() {
  const { rows: prompts, error, add, update, remove, restore } = useLocalCollection<Prompt>('prompts', DEMO_PROMPTS)
  const updateLastUsed = useCallback((id: string) => update(id, { lastUsedAt: new Date().toISOString() }), [update])
  return { prompts, loading: false, error, addPrompt: add, updatePrompt: update, deletePrompt: remove, restorePrompt: restore, updateLastUsed }
}
