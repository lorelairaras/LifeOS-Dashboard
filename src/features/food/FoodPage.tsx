import { useMemo, useState } from 'react'
import { Plus, UtensilsCrossed, Pencil, Trash2, Sparkles } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import DeletedNotice from '@/components/DeletedNotice'
import Modal from '@/components/Modal'
import Button from '@/components/Button'
import Select from '@/components/Select'
import ConfirmDialog from '@/components/ConfirmDialog'
import Tabs from '@/components/Tabs'
import { tabPanelProps } from '@/components/tabs.utils'
import { RatingStars } from '@/components/RatingInput'
import { useSaveEdit } from '@/hooks/useSaveEdit'
import { useToast } from '@/hooks/useToast'
import { localIsoDate, dayLetter } from '@/features/habits/utils/dates'
import FoodForm from './components/FoodForm'
import MealForm from './components/MealForm'
import { useFood } from './useFood'
import { agoText, daysBetween, suggestFood } from './foodSuggestions'
import { FOOD_GROUPS, type FoodEntry, type FoodInput, type MealInput } from './foodTypes'

type Tab = 'next' | 'list' | 'log'
type KindFilter = 'all' | FoodEntry['kind']
type StatusFilter = 'all' | FoodEntry['status']
type Sort = 'rating' | 'recent' | 'name'

const TABS_ID = 'food'
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const KIND_LABEL = { dish: 'Dish', restaurant: 'Restaurant', recipe: 'Recipe' } as const

function meta(e: FoodEntry): string {
  return [KIND_LABEL[e.kind], e.cuisine, e.where].filter(Boolean).join(' · ')
}

/** LIFE-FOOD-001: food you love, what to try next, and a light meal log. All on this device. */
export default function FoodPage() {
  const toast = useToast()
  const { entries, meals, error, addEntry, updateEntry, deleteEntry, logMeal, deleteMeal } =
    useFood()
  const today = localIsoDate()

  const [tab, setTab] = useState<Tab>('next')
  const [kind, setKind] = useState<KindFilter>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [sort, setSort] = useState<Sort>('rating')
  const saveEdit = useSaveEdit<FoodEntry, FoodInput>(updateEntry, { tidiedLists: ['tags'] })
  const [editing, setEditing] = useState<FoodEntry | 'new' | null>(null)
  const [logging, setLogging] = useState<{ foodId?: string } | null>(null)
  const [deleting, setDeleting] = useState<FoodEntry | null>(null)

  const suggestions = useMemo(() => suggestFood(entries, meals, today), [entries, meals, today])
  const cuisines = useMemo(
    () => [...new Set(entries.map((e) => e.cuisine.trim()).filter(Boolean))].sort(),
    [entries]
  )

  const list = useMemo(() => {
    const rows = entries.filter(
      (e) => (kind === 'all' || e.kind === kind) && (status === 'all' || e.status === status)
    )
    const by: Record<Sort, (a: FoodEntry, b: FoodEntry) => number> = {
      rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || a.name.localeCompare(b.name),
      recent: (a, b) =>
        (b.lastHad ?? '').localeCompare(a.lastHad ?? '') || a.name.localeCompare(b.name),
      name: (a, b) => a.name.localeCompare(b.name),
    }
    return rows.sort(by[sort])
  }, [entries, kind, status, sort])

  const week = Array.from({ length: 7 }, (_, i) => localIsoDate(6 - i))
  const recentMeals = meals
    .filter((m) => {
      const d = daysBetween(m.date, today)
      return d >= 0 && d < 14
    })
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
  const mealDays = [...new Set(recentMeals.map((m) => m.date))]

  const saveEntry = (data: FoodInput) => {
    if (editing && editing !== 'new') {
      if (!saveEdit(editing, data, `Saved ${data.name}`)) return
    } else {
      addEntry(data)
      toast({
        message:
          data.status === 'want' ? `Added ${data.name} to want to try` : `Added ${data.name}`,
      })
    }
    setEditing(null)
  }

  const saveMeal = (data: MealInput) => {
    const undo = logMeal(data)
    setLogging(null)
    toast({ message: `Logged ${data.what}`, action: { label: 'Undo', onClick: undo } })
  }

  const confirmDelete = () => {
    if (deleting) {
      const undo = deleteEntry(deleting.id)
      toast({ message: `Deleted ${deleting.name}`, action: { label: 'Undo', onClick: undo } })
    }
    setDeleting(null)
  }

  return (
    <div className="mx-auto max-w-[1100px]">
      <PageHeader
        icon={UtensilsCrossed}
        title="Food"
        description="What you love, what to try next, and what you ate."
        action={{
          label: 'Add food',
          onClick: () => setEditing('new'),
          icon: <Plus size={16} aria-hidden="true" />,
        }}
      />

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm text-error"
        >
          {error}
        </div>
      )}

      <Tabs<Tab>
        idBase={TABS_ID}
        label="Food views"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'next', label: 'Next up', badge: suggestions.length || undefined },
          { id: 'list', label: 'Favourites', badge: entries.length },
          { id: 'log', label: 'Meal log' },
        ]}
      >
        <Button size="sm" variant="secondary" onClick={() => setLogging({})}>
          Log a meal
        </Button>
      </Tabs>

      {tab === 'next' && (
        <section {...tabPanelProps(TABS_ID, 'next')} className="outline-none">
          {suggestions.length === 0 ? (
            <div className="rounded-panel border border-dashed border-line px-6 py-10">
              <Sparkles size={28} className="mb-3 text-muted" aria-hidden="true" />
              <h2 className="text-base font-medium text-ink">No suggestions yet</h2>
              <p className="mt-1 max-w-prose text-sm text-sec">
                Suggestions come from your own list: things you want to try, favourites you haven't
                had in three weeks, cuisines you rate highly, and food groups your week is short of.
                Add a few dishes and rate them to get started.
              </p>
              <Button className="mt-4" onClick={() => setEditing('new')}>
                Add food
              </Button>
            </div>
          ) : (
            <ol className="grid gap-3 sm:grid-cols-2" aria-label="Suggestions">
              {suggestions.map((s) => (
                <li
                  key={s.entry.id}
                  className="flex flex-col rounded-panel border border-line bg-card p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-[15px] font-medium text-ink">{s.entry.name}</h2>
                      <p className="mt-0.5 truncate text-xs text-muted">{meta(s.entry)}</p>
                    </div>
                    {s.entry.status === 'tried' && <RatingStars value={s.entry.rating} />}
                  </div>
                  <p className="mt-3 flex-1 text-sm text-sec">{s.reason}</p>
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => setLogging({ foodId: s.entry.id })}
                      aria-label={`Log it: ${s.entry.name}`}
                    >
                      Log it
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditing(s.entry)}
                      aria-label={`Edit ${s.entry.name}`}
                    >
                      Edit
                    </Button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      {tab === 'list' && (
        <section {...tabPanelProps(TABS_ID, 'list')} className="outline-none">
          <div className="mb-3 flex flex-wrap gap-2">
            <div className="w-40">
              <Select
                aria-label="Kind"
                value={kind}
                onChange={(e) => setKind(e.target.value as KindFilter)}
                options={[
                  { value: 'all', label: 'All kinds' },
                  { value: 'dish', label: 'Dishes' },
                  { value: 'restaurant', label: 'Restaurants' },
                  { value: 'recipe', label: 'Recipes' },
                ]}
              />
            </div>
            <div className="w-40">
              <Select
                aria-label="Status"
                value={status}
                onChange={(e) => setStatus(e.target.value as StatusFilter)}
                options={[
                  { value: 'all', label: 'Tried and want' },
                  { value: 'tried', label: 'Tried' },
                  { value: 'want', label: 'Want to try' },
                ]}
              />
            </div>
            <div className="w-44">
              <Select
                aria-label="Sort by"
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                options={[
                  { value: 'rating', label: 'Best rated first' },
                  { value: 'recent', label: 'Last had first' },
                  { value: 'name', label: 'Name A–Z' },
                ]}
              />
            </div>
          </div>
          {list.length === 0 ? (
            <p className="rounded-panel border border-dashed border-line px-6 py-10 text-sm text-sec">
              {entries.length === 0
                ? 'Nothing here yet. Add a dish, restaurant or recipe you love or want to try.'
                : 'Nothing matches these filters.'}
            </p>
          ) : (
            <ul
              className="divide-y divide-line rounded-panel border border-line bg-card"
              aria-label="Food list"
            >
              {list.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{e.name}</p>
                    <p className="truncate text-xs text-muted">{meta(e)}</p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-sec">
                    {e.status === 'want' ? (
                      <span className="rounded-full bg-mist px-2 py-0.5 text-ink">Want to try</span>
                    ) : (
                      <>
                        <RatingStars value={e.rating} />
                        <span className="w-28 text-right">
                          {e.lastHad
                            ? `Had ${agoText(daysBetween(e.lastHad, today))}`
                            : 'Not logged yet'}
                        </span>
                      </>
                    )}
                    <div className="flex">
                      <button
                        type="button"
                        onClick={() => setEditing(e)}
                        className="rounded p-1.5 text-muted hover:bg-hover hover:text-ink"
                        aria-label={`Edit ${e.name}`}
                      >
                        <Pencil size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(e)}
                        className="rounded p-1.5 text-muted hover:bg-hover hover:text-ink"
                        aria-label={`Delete ${e.name}`}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === 'log' && (
        <section {...tabPanelProps(TABS_ID, 'log')} className="space-y-6 outline-none">
          <div className="overflow-x-auto rounded-panel border border-line bg-card p-4">
            <table className="w-full min-w-[320px] text-sm">
              <caption className="mb-2 text-left text-sm font-medium text-ink">
                Food groups this week
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="w-24 text-left text-xs font-normal text-muted">
                    <span className="sr-only">Group</span>
                  </th>
                  {week.map((d, i) => (
                    <th key={d} scope="col" className="text-center text-xs font-normal text-muted">
                      <abbr title={d} className="no-underline">
                        {i === 6 ? 'Today' : dayLetter(6 - i)}
                      </abbr>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FOOD_GROUPS.map((g) => (
                  <tr key={g}>
                    <th scope="row" className="py-1 text-left text-xs font-normal text-sec">
                      {cap(g)}
                    </th>
                    {week.map((d) => {
                      const had = meals.some((m) => m.date === d && m.groups.includes(g))
                      return (
                        <td key={d} className="py-1 text-center">
                          <span
                            className={`inline-block h-3 w-3 rounded-full ${had ? 'bg-sage' : 'border border-line'}`}
                            role="img"
                            aria-label={had ? 'Yes' : 'No'}
                          />
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {mealDays.length === 0 ? (
            <p className="rounded-panel border border-dashed border-line px-6 py-10 text-sm text-sec">
              No meals in the last two weeks. Log one to start your week view.
            </p>
          ) : (
            mealDays.map((d) => (
              <div key={d}>
                <h2 className="mb-2 text-sm font-medium text-ink">
                  {d === today
                    ? 'Today'
                    : agoText(daysBetween(d, today)) === 'yesterday'
                      ? 'Yesterday'
                      : d}
                </h2>
                <ul
                  className="divide-y divide-line rounded-panel border border-line bg-card"
                  aria-label={`Meals on ${d}`}
                >
                  {recentMeals
                    .filter((m) => m.date === d)
                    .map((m) => (
                      <li key={m.id} className="flex items-center gap-3 px-4 py-2.5">
                        <span className="w-20 shrink-0 text-xs text-muted">{cap(m.meal)}</span>
                        <span className="min-w-0 flex-1 truncate text-sm text-ink">{m.what}</span>
                        <span className="hidden truncate text-xs text-muted sm:inline">
                          {m.groups.map(cap).join(', ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const undo = deleteMeal(m.id)
                            toast({
                              message: `Removed ${m.what}`,
                              action: { label: 'Undo', onClick: undo },
                            })
                          }}
                          className="rounded p-1.5 text-muted hover:bg-hover hover:text-ink"
                          aria-label={`Remove ${m.what} on ${m.date}`}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            ))
          )}
        </section>
      )}

      <Modal
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
        title={editing && editing !== 'new' ? 'Edit food' : 'Add food'}
        maxWidth="max-w-xl"
      >
        {editing !== null && (
          <>
            {editing !== 'new' && !entries.some((e) => e.id === editing.id) && <DeletedNotice />}
            <FoodForm
              initial={editing === 'new' ? undefined : editing}
              cuisines={cuisines}
              onSubmit={saveEntry}
              onCancel={() => setEditing(null)}
            />
          </>
        )}
      </Modal>

      <Modal
        isOpen={logging !== null}
        onClose={() => setLogging(null)}
        title="Log a meal"
        maxWidth="max-w-xl"
      >
        {logging !== null && (
          <MealForm
            entries={entries}
            foodId={logging.foodId}
            onSubmit={saveMeal}
            onCancel={() => setLogging(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
        title="Delete food"
        message={`Delete "${deleting?.name}"? Meals you logged with it stay in the log.`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}
