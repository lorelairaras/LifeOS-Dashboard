import { focusFirstInvalid } from '@/lib/formFocus'
import { useState } from 'react'
import Button from '@/components/Button'
import FormField from '@/components/FormField'
import Input from '@/components/Input'
import Select from '@/components/Select'
import Textarea from '@/components/Textarea'
import RatingInput from '@/components/RatingInput'
import {
  FOOD_KINDS,
  type FoodEntry,
  type FoodInput,
  type FoodKind,
  type FoodStatus,
} from '../foodTypes'

const KIND_LABEL: Record<FoodKind, string> = {
  dish: 'Dish',
  restaurant: 'Restaurant',
  recipe: 'Recipe',
}

interface FoodFormProps {
  initial?: FoodEntry
  /** Cuisines already used, offered as suggestions. */
  cuisines: string[]
  onSubmit: (data: FoodInput) => void
  onCancel: () => void
}

/** Add or edit a dish, restaurant or recipe (LIFE-FOOD-001). */
export default function FoodForm({ initial, cuisines, onSubmit, onCancel }: FoodFormProps) {
  const [name, setName] = useState(initial?.name ?? '')
  const [kind, setKind] = useState<FoodKind>(initial?.kind ?? 'dish')
  const [cuisine, setCuisine] = useState(initial?.cuisine ?? '')
  const [status, setStatus] = useState<FoodStatus>(initial?.status ?? 'tried')
  const [rating, setRating] = useState<number | null>(initial?.rating ?? null)
  const [where, setWhere] = useState(initial?.where ?? '')
  const [tags, setTags] = useState((initial?.tags ?? []).join(', '))
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [error, setError] = useState<string | undefined>()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      setError('Give it a name.')
      focusFirstInvalid(e.currentTarget)
      return
    }
    onSubmit({
      name: name.trim(),
      kind,
      cuisine: cuisine.trim(),
      status,
      rating: status === 'want' ? null : rating,
      timesHad: initial?.timesHad ?? 0,
      lastHad: initial?.lastHad ?? null,
      where: where.trim(),
      notes: notes.trim(),
      tags: [
        ...new Set(
          tags
            .split(',')
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean)
        ),
      ],
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <FormField label="Name" htmlFor="food-name" error={error} required>
        <Input
          id="food-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={error}
          autoFocus
          placeholder="Khao soi"
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Kind" htmlFor="food-kind">
          <Select
            id="food-kind"
            value={kind}
            onChange={(e) => setKind(e.target.value as FoodKind)}
            options={FOOD_KINDS.map((k) => ({ value: k, label: KIND_LABEL[k] }))}
          />
        </FormField>
        <FormField label="Cuisine" htmlFor="food-cuisine">
          <Input
            id="food-cuisine"
            value={cuisine}
            onChange={(e) => setCuisine(e.target.value)}
            list="food-cuisines"
            placeholder="Thai"
          />
          <datalist id="food-cuisines">
            {cuisines.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </FormField>
      </div>

      <fieldset>
        <legend className="mb-1 block text-sm font-medium text-text-primary">Status</legend>
        <div className="flex gap-2">
          {(['tried', 'want'] as const).map((s) => (
            <label
              key={s}
              className={`cursor-pointer rounded-full border px-3 py-1 text-sm focus-within:outline focus-within:outline-2 focus-within:outline-sage ${
                status === s
                  ? 'border-sage bg-mist text-ink'
                  : 'border-line text-sec hover:bg-hover'
              }`}
            >
              <input
                type="radio"
                name="food-status"
                checked={status === s}
                onChange={() => setStatus(s)}
                className="sr-only"
              />
              {s === 'tried' ? 'Tried it' : 'Want to try'}
            </label>
          ))}
        </div>
      </fieldset>

      {status === 'tried' && <RatingInput name="food-rating" value={rating} onChange={setRating} />}

      <FormField label={kind === 'recipe' ? 'Source' : 'Where'} htmlFor="food-where">
        <Input
          id="food-where"
          value={where}
          onChange={(e) => setWhere(e.target.value)}
          placeholder={kind === 'recipe' ? 'Cookbook, website or person' : 'Place or area'}
        />
      </FormField>

      <FormField label="Tags" htmlFor="food-tags">
        <Input
          id="food-tags"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="vegetables, spicy"
          aria-describedby="food-tags-hint"
        />
        <p id="food-tags-hint" className="text-xs text-muted">
          Separate with commas. Add vegetables, fruit or protein to get it suggested when your week
          is short of them.
        </p>
      </FormField>

      <FormField label="Notes" htmlFor="food-notes">
        <Textarea
          id="food-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
        />
      </FormField>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{initial ? 'Save changes' : 'Add food'}</Button>
      </div>
    </form>
  )
}
