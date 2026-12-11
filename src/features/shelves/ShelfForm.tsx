import { focusFirstInvalid } from '@/lib/formFocus'
import { useState } from 'react'
import Button from '@/components/Button'
import FormField from '@/components/FormField'
import Input from '@/components/Input'
import Select from '@/components/Select'
import Textarea from '@/components/Textarea'
import RatingInput from '@/components/RatingInput'
import type { ShelfConfig, ShelfInput, ShelfItem, ShelfStatus } from './shelfTypes'

interface ShelfFormProps {
  config: ShelfConfig
  initial?: ShelfItem
  /** Genres already used, offered as suggestions. */
  genres: string[]
  onSubmit: (data: ShelfInput) => void
  onCancel: () => void
}

const wholeOrNull = (s: string) =>
  s.trim() === '' ? null : Math.max(0, Math.floor(Number(s)) || 0)

/** Add or edit one item on a shelf (music, or watch and read). */
export default function ShelfForm({ config, initial, genres, onSubmit, onCancel }: ShelfFormProps) {
  const id = config.name
  const [title, setTitle] = useState(initial?.title ?? '')
  const [kind, setKind] = useState(initial?.kind ?? config.kinds[0].id)
  const [creator, setCreator] = useState(initial?.creator ?? '')
  const [genre, setGenre] = useState(initial?.genre ?? '')
  const [status, setStatus] = useState<ShelfStatus>(initial?.status ?? config.statuses[0].id)
  const [rating, setRating] = useState<number | null>(initial?.rating ?? null)
  const [progress, setProgress] = useState(String(initial?.progress ?? 0))
  const [total, setTotal] = useState(initial?.total == null ? '' : String(initial.total))
  const [where, setWhere] = useState(initial?.where ?? '')
  const [tags, setTags] = useState((initial?.tags ?? []).join(', '))
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [error, setError] = useState<string | undefined>()

  const unit = config.kinds.find((k) => k.id === kind)?.unit

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('Give it a title.')
      focusFirstInvalid(e.currentTarget)
      return
    }
    // A total of 0 means "not known yet", the same as an empty field.
    const totalN = unit ? wholeOrNull(total) || null : null
    let progressN = unit ? (wholeOrNull(progress) ?? 0) : 0
    if (totalN !== null) progressN = Math.min(progressN, totalN)
    onSubmit({
      title: title.trim(),
      kind,
      creator: creator.trim(),
      genre: genre.trim(),
      status,
      rating: status === 'want' ? null : rating,
      progress: progressN,
      total: totalN,
      lastTouched: initial?.lastTouched ?? null,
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
      <FormField label="Title" htmlFor={`${id}-title`} error={error} required>
        <Input
          id={`${id}-title`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={error}
          autoFocus
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Kind" htmlFor={`${id}-kind`}>
          <Select
            id={`${id}-kind`}
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            options={config.kinds.map((k) => ({ value: k.id, label: k.label }))}
          />
        </FormField>
        <FormField label="Status" htmlFor={`${id}-status`}>
          <Select
            id={`${id}-status`}
            value={status}
            onChange={(e) => setStatus(e.target.value as ShelfStatus)}
            options={config.statuses.map((s) => ({ value: s.id, label: s.label }))}
          />
        </FormField>
        <FormField label={config.creatorLabel} htmlFor={`${id}-creator`}>
          <Input
            id={`${id}-creator`}
            value={creator}
            onChange={(e) => setCreator(e.target.value)}
          />
        </FormField>
        <FormField label={config.genreLabel} htmlFor={`${id}-genre`}>
          <Input
            id={`${id}-genre`}
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            list={`${id}-genres`}
          />
          <datalist id={`${id}-genres`}>
            {genres.map((g) => (
              <option key={g} value={g} />
            ))}
          </datalist>
        </FormField>
        {unit && (
          <>
            <FormField
              label={`${unit.charAt(0).toUpperCase() + unit.slice(1)}s done`}
              htmlFor={`${id}-progress`}
            >
              <Input
                id={`${id}-progress`}
                type="number"
                inputMode="numeric"
                min={0}
                value={progress}
                onChange={(e) => setProgress(e.target.value)}
              />
            </FormField>
            <FormField label={`Total ${unit}s`} htmlFor={`${id}-total`}>
              <Input
                id={`${id}-total`}
                type="number"
                inputMode="numeric"
                min={0}
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                placeholder="Unknown or ongoing"
              />
            </FormField>
          </>
        )}
      </div>

      {status !== 'want' && (
        <RatingInput name={`${id}-rating`} value={rating} onChange={setRating} />
      )}

      <FormField label="Where" htmlFor={`${id}-where`}>
        <Input
          id={`${id}-where`}
          value={where}
          onChange={(e) => setWhere(e.target.value)}
          placeholder={config.wherePlaceholder}
        />
      </FormField>

      <FormField label="Tags" htmlFor={`${id}-tags`}>
        <Input
          id={`${id}-tags`}
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="Separate with commas"
        />
      </FormField>

      <FormField label="Notes" htmlFor={`${id}-notes`}>
        <Textarea
          id={`${id}-notes`}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
        />
      </FormField>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{initial ? 'Save changes' : 'Add'}</Button>
      </div>
    </form>
  )
}
