import { focusFirstInvalid } from '@/lib/formFocus'
import { useState } from 'react'
import Button from '@/components/Button'
import FormField from '@/components/FormField'
import Input from '@/components/Input'
import Select from '@/components/Select'
import { localIsoDate } from '@/features/habits/utils/dates'
import {
  FOOD_GROUPS,
  MEAL_TIMES,
  type FoodEntry,
  type FoodGroup,
  type MealInput,
  type MealTime,
} from '../foodTypes'

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function mealForNow(): MealTime {
  const h = new Date().getHours()
  if (h < 11) return 'breakfast'
  if (h < 16) return 'lunch'
  if (h < 22) return 'dinner'
  return 'snack'
}

interface MealFormProps {
  entries: FoodEntry[]
  /** Pre-select a food entry (from "Log it"). */
  foodId?: string
  onSubmit: (data: MealInput) => void
  onCancel: () => void
}

/** Log what was eaten (LIFE-FOOD-001). Linking an entry counts it as had. */
export default function MealForm({ entries, foodId, onSubmit, onCancel }: MealFormProps) {
  const linkedAtStart = entries.find((e) => e.id === foodId)
  const [date, setDate] = useState(localIsoDate())
  const [meal, setMeal] = useState<MealTime>(mealForNow())
  const [what, setWhat] = useState(linkedAtStart?.name ?? '')
  const [link, setLink] = useState(foodId ?? '')
  const [groups, setGroups] = useState<FoodGroup[]>(
    (linkedAtStart?.tags ?? []).filter((t): t is FoodGroup =>
      (FOOD_GROUPS as readonly string[]).includes(t)
    )
  )
  const [error, setError] = useState<string | undefined>()

  const onLink = (id: string) => {
    setLink(id)
    const e = entries.find((x) => x.id === id)
    if (e && !what.trim()) setWhat(e.name)
  }

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!what.trim()) {
      setError('Say what you ate.')
      focusFirstInvalid(ev.currentTarget)
      return
    }
    onSubmit({ date, meal, what: what.trim(), foodId: link || null, groups })
  }

  const sorted = [...entries].sort((a, b) => a.name.localeCompare(b.name))

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <FormField label="What you ate" htmlFor="meal-what" error={error} required>
        <Input
          id="meal-what"
          value={what}
          onChange={(e) => setWhat(e.target.value)}
          error={error}
          autoFocus
          placeholder="Chicken rice"
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Date" htmlFor="meal-date">
          <Input
            id="meal-date"
            type="date"
            value={date}
            max={localIsoDate()}
            onChange={(e) => setDate(e.target.value || localIsoDate())}
          />
        </FormField>
        <FormField label="Meal" htmlFor="meal-time">
          <Select
            id="meal-time"
            value={meal}
            onChange={(e) => setMeal(e.target.value as MealTime)}
            options={MEAL_TIMES.map((m) => ({ value: m, label: cap(m) }))}
          />
        </FormField>
      </div>

      <FormField label="From your food list" htmlFor="meal-link">
        <Select
          id="meal-link"
          value={link}
          onChange={(e) => onLink(e.target.value)}
          options={[
            { value: '', label: 'Not on the list' },
            ...sorted.map((e) => ({ value: e.id, label: e.name })),
          ]}
        />
      </FormField>

      <fieldset>
        <legend className="mb-1 block text-sm font-medium text-text-primary">Food groups</legend>
        <div className="flex flex-wrap gap-2">
          {FOOD_GROUPS.map((g) => {
            const on = groups.includes(g)
            return (
              <label
                key={g}
                className={`cursor-pointer rounded-full border px-3 py-1 text-sm focus-within:outline focus-within:outline-2 focus-within:outline-sage ${
                  on ? 'border-sage bg-mist text-ink' : 'border-line text-sec hover:bg-hover'
                }`}
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() =>
                    setGroups((prev) => (on ? prev.filter((x) => x !== g) : [...prev, g]))
                  }
                  className="sr-only"
                />
                {cap(g)}
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Log meal</Button>
      </div>
    </form>
  )
}
