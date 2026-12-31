import { useState } from 'react'
import { Plus, Wallet } from 'lucide-react'
import type { BudgetEntry, EntryType } from '@/types'
import { useBudget } from '@/features/budget/hooks/useBudget'
import type { BudgetInput } from '@/features/budget/hooks/useBudget'
import BudgetEntryCard from '@/features/budget/components/BudgetEntryCard'
import BudgetFilters from '@/features/budget/components/BudgetFilters'
import BudgetForm from '@/features/budget/components/BudgetForm'
import SummaryBar from '@/features/budget/components/SummaryBar'
import PageHeader from '@/components/PageHeader'
import EmptyState from '@/components/EmptyState'
import DeletedNotice from '@/components/DeletedNotice'
import Modal from '@/components/Modal'
import ConfirmDialog from '@/components/ConfirmDialog'
import { useSaveEdit } from '@/hooks/useSaveEdit'
import { useToast } from '@/hooks/useToast'

export default function BudgetPage() {
  const toast = useToast()
  const { entries, loading, error, addEntry, updateEntry, deleteEntry, undoAddEntry } = useBudget()

  const saveEdit = useSaveEdit<BudgetEntry, BudgetInput>(updateEntry)

  const [typeFilter, setTypeFilter] = useState<EntryType | 'all'>('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<BudgetEntry | null>(null)
  const [deletingEntry, setDeletingEntry] = useState<BudgetEntry | null>(null)

  const filtered = entries
    .filter((e) => typeFilter === 'all' || e.type === typeFilter)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))

  const handleOpenCreate = () => {
    setEditingEntry(null)
    setFormOpen(true)
  }

  const handleOpenEdit = (entry: BudgetEntry) => {
    setEditingEntry(entry)
    setFormOpen(true)
  }

  const handleFormClose = () => {
    setFormOpen(false)
    setEditingEntry(null)
  }

  const handleFormSubmit = (data: BudgetInput) => {
    if (editingEntry) {
      // Kept open when the entry no longer exists, so the text is not lost.
      if (!saveEdit(editingEntry, data, `Saved ${data.title}`)) return
    } else {
      const row = addEntry(data)
      toast({
        message: `Entry added: ${row.title}`,
        action: {
          label: 'Undo',
          onClick: () => {
            if (!undoAddEntry(row))
              toast({ message: `Kept "${row.title}" because it changed after you added it` })
          },
        },
      })
    }
    handleFormClose()
  }

  const handleDeleteConfirm = () => {
    if (deletingEntry) {
      const undo = deleteEntry(deletingEntry.id)
      toast({ message: 'Entry deleted', action: { label: 'Undo', onClick: undo } })
    }
    setDeletingEntry(null)
  }

  return (
    <div className="mx-auto max-w-[1100px]">
      <PageHeader
        icon={Wallet}
        title="Budget"
        description="Track income and expenses. See where your money goes."
        action={{
          label: 'Add Entry',
          onClick: handleOpenCreate,
          icon: <Plus size={16} aria-hidden="true" />,
        }}
      />

      <div
        role="status"
        aria-live="polite"
        className={loading ? 'py-12 text-center text-sm text-text-muted' : 'sr-only'}
      >
        {loading ? 'Loading budget...' : ''}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm text-error"
        >
          {error}
        </div>
      )}

      {!loading && entries.length > 0 && (
        <>
          <SummaryBar entries={entries} />
          <div className="mb-6">
            <BudgetFilters typeFilter={typeFilter} onTypeChange={setTypeFilter} />
          </div>
        </>
      )}

      {!loading && entries.length === 0 ? (
        <EmptyState
          title="No budget entries yet"
          description="Record your first income or expense to start tracking."
          action={{ label: 'Add Entry', onClick: handleOpenCreate }}
          icon={<Wallet size={40} />}
        />
      ) : filtered.length === 0 ? (
        <div className="rounded-panel border-2 border-dashed border-surface-700 py-12 text-center">
          <p className="text-sm text-text-secondary">No entries match the current filter.</p>
          <button
            type="button"
            className="mt-2 text-sm text-accent hover:underline"
            onClick={() => setTypeFilter('all')}
          >
            Clear filter
          </button>
        </div>
      ) : (
        <ul data-testid="budget-list" className="space-y-3">
          {filtered.map((entry) => (
            <BudgetEntryCard
              key={entry.id}
              entry={entry}
              onEdit={handleOpenEdit}
              onDelete={setDeletingEntry}
            />
          ))}
        </ul>
      )}

      <Modal
        isOpen={formOpen}
        onClose={handleFormClose}
        title={editingEntry ? 'Edit Entry' : 'Add Entry'}
      >
        {editingEntry && !entries.some((e) => e.id === editingEntry.id) && <DeletedNotice />}
        <BudgetForm
          initialEntry={editingEntry ?? undefined}
          onSubmit={handleFormSubmit}
          onCancel={handleFormClose}
        />
      </Modal>

      <ConfirmDialog
        isOpen={deletingEntry !== null}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeletingEntry(null)}
        title="Delete Entry"
        message={`Delete "${deletingEntry?.title}"?`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}
