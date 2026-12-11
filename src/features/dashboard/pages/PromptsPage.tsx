import { useState } from 'react'
import { Plus, BookOpen, Sparkles } from 'lucide-react'
import type { Prompt, PromptCategory } from '@/types'
import { usePrompts } from '@/features/prompts/hooks/usePrompts'
import type { PromptInput } from '@/features/prompts/hooks/usePrompts'
import { usePromptImprover } from '@/hooks/usePromptImprover'
import PromptCard from '@/features/prompts/components/PromptCard'
import PromptForm from '@/features/prompts/components/PromptForm'
import PromptDetail from '@/features/prompts/components/PromptDetail'
import PromptFilters from '@/features/prompts/components/PromptFilters'
import PromptImproveModal from '@/features/prompts/components/PromptImproveModal'
import PageHeader from '@/components/PageHeader'
import EmptyState from '@/components/EmptyState'
import Modal from '@/components/Modal'
import ConfirmDialog from '@/components/ConfirmDialog'
import { useToast } from '@/hooks/useToast'

export default function PromptsPage() {
  const toast = useToast()
  const {
    prompts,
    loading,
    error,
    addPrompt,
    updatePrompt,
    deletePrompt,
    undoAddPrompt,
    updateLastUsed,
  } = usePrompts()
  const {
    result: improvedText,
    loading: improving,
    error: improveError,
    improve,
    clear: clearImprove,
  } = usePromptImprover()

  const [categoryFilter, setCategoryFilter] = useState<PromptCategory | 'all'>('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null)
  const [viewingPrompt, setViewingPrompt] = useState<Prompt | null>(null)
  const [deletingPrompt, setDeletingPrompt] = useState<Prompt | null>(null)
  const [improvingPrompt, setImprovingPrompt] = useState<Prompt | null>(null)

  const filtered =
    categoryFilter === 'all' ? prompts : prompts.filter((p) => p.category === categoryFilter)

  const handleOpenCreate = () => {
    setEditingPrompt(null)
    setFormOpen(true)
  }

  const handleOpenEdit = (prompt: Prompt) => {
    setEditingPrompt(prompt)
    setFormOpen(true)
  }

  const handleFormClose = () => {
    setFormOpen(false)
    setEditingPrompt(null)
  }

  const handleFormSubmit = (data: PromptInput) => {
    if (editingPrompt) {
      updatePrompt(editingPrompt.id, data)
    } else {
      const row = addPrompt(data)
      toast({
        message: `Prompt added: ${row.title}`,
        action: {
          label: 'Undo',
          onClick: () => {
            if (!undoAddPrompt(row))
              toast({ message: `Kept "${row.title}" because it changed after you added it` })
          },
        },
      })
    }
    handleFormClose()
  }

  const handleDeleteConfirm = () => {
    if (deletingPrompt) {
      const undo = deletePrompt(deletingPrompt.id)
      toast({ message: 'Prompt deleted', action: { label: 'Undo', onClick: undo } })
    }
    setDeletingPrompt(null)
  }

  const handleImprove = (prompt: Prompt) => {
    setImprovingPrompt(prompt)
    improve(prompt.body)
  }

  const handleAcceptImprove = (improvedBody: string) => {
    if (improvingPrompt) {
      updatePrompt(improvingPrompt.id, { body: improvedBody })
    }
    setImprovingPrompt(null)
    clearImprove()
  }

  const handleCloseImprove = () => {
    setImprovingPrompt(null)
    clearImprove()
  }

  return (
    <div className="mx-auto max-w-[1100px]">
      <PageHeader
        icon={Sparkles}
        title="Prompts"
        description="Save and reuse your best AI prompts."
        action={{
          label: 'Add Prompt',
          onClick: handleOpenCreate,
          icon: <Plus size={16} aria-hidden="true" />,
        }}
      />

      <div
        role="status"
        aria-live="polite"
        className={loading ? 'py-12 text-center text-sm text-text-muted' : 'sr-only'}
      >
        {loading ? 'Loading prompts...' : ''}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm text-error"
        >
          {error}
        </div>
      )}

      {!loading && prompts.length > 0 && (
        <div className="mb-6">
          <PromptFilters categoryFilter={categoryFilter} onCategoryChange={setCategoryFilter} />
        </div>
      )}

      {!loading && prompts.length === 0 ? (
        <EmptyState
          title="Your prompt library is empty"
          description="Save your first prompt to start building your personal AI workflow."
          action={{ label: 'Add Prompt', onClick: handleOpenCreate }}
          icon={<BookOpen size={40} />}
        />
      ) : filtered.length === 0 ? (
        <div className="rounded-panel border-2 border-dashed border-surface-700 py-12 text-center">
          <p className="text-sm text-text-secondary">No prompts in this category.</p>
          <button
            type="button"
            className="mt-2 text-sm text-accent hover:underline"
            onClick={() => setCategoryFilter('all')}
          >
            Show all prompts
          </button>
        </div>
      ) : (
        <ul
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Prompt library"
          data-testid="prompt-grid"
        >
          {filtered.map((prompt) => (
            <li key={prompt.id}>
              <PromptCard
                prompt={prompt}
                onCopy={updateLastUsed}
                onEdit={handleOpenEdit}
                onDelete={setDeletingPrompt}
                onView={setViewingPrompt}
                onImprove={handleImprove}
              />
            </li>
          ))}
        </ul>
      )}

      <Modal
        isOpen={formOpen}
        onClose={handleFormClose}
        title={editingPrompt ? 'Edit Prompt' : 'New Prompt'}
        maxWidth="max-w-xl"
      >
        <PromptForm
          initialPrompt={editingPrompt ?? undefined}
          onSubmit={handleFormSubmit}
          onCancel={handleFormClose}
        />
      </Modal>

      <PromptDetail
        prompt={viewingPrompt}
        isOpen={!!viewingPrompt}
        onClose={() => setViewingPrompt(null)}
        onEdit={(p) => {
          setViewingPrompt(null)
          handleOpenEdit(p)
        }}
        onCopy={updateLastUsed}
        onImprove={(p) => {
          setViewingPrompt(null)
          handleImprove(p)
        }}
      />

      <ConfirmDialog
        isOpen={!!deletingPrompt}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingPrompt(null)}
        title="Delete prompt"
        message={`Delete "${deletingPrompt?.title}"?`}
        confirmLabel="Delete"
        variant="danger"
      />

      <PromptImproveModal
        isOpen={!!improvingPrompt}
        onClose={handleCloseImprove}
        onAccept={handleAcceptImprove}
        originalText={improvingPrompt?.body ?? ''}
        improvedText={improvedText}
        loading={improving}
        error={improveError}
      />
    </div>
  )
}
