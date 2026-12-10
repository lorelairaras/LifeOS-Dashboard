import { focusFirstInvalid } from '@/lib/formFocus'
import { useState } from 'react'
import Button from '@/components/Button'
import FormField from '@/components/FormField'
import Input from '@/components/Input'
import Textarea from '@/components/Textarea'
import { siteName, webUrl } from './linkImport'
import type { LinkInput, LinkItem } from './libraryTypes'

interface LinkFormProps {
  initial?: LinkItem
  collections: string[]
  onSubmit: (data: LinkInput) => void
  onCancel: () => void
}

/** Add or edit one saved link (LIFE-LIB-001, FR-LIB-01/07). */
export default function LinkForm({ initial, collections, onSubmit, onCancel }: LinkFormProps) {
  const [url, setUrl] = useState(initial?.url ?? '')
  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [collection, setCollection] = useState(initial?.collection ?? '')
  const [tags, setTags] = useState(initial?.tags.join(', ') ?? '')
  const [notes, setNotes] = useState(initial?.notes ?? '')
  const [error, setError] = useState('')

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    // Add https:// only when no scheme was typed, so mailto: or ftp: are refused, not rewritten.
    // "localhost:3000" is a host and port, not a scheme.
    const hasScheme =
      /^[a-z][a-z0-9+.-]*:/i.test(url.trim()) && !/^[^:/]+:\d+(\/|$)/.test(url.trim())
    const clean = webUrl(url) ?? (hasScheme ? null : webUrl(`https://${url.trim()}`))
    if (!url.trim() || !clean || /\s/.test(url.trim())) {
      setError('Enter a web address, for example https://example.org')
      focusFirstInvalid(e.currentTarget)
      return
    }
    onSubmit({
      url: clean,
      title: title.trim() || siteName(clean),
      description: description.trim(),
      collection: collection.trim(),
      tags: [
        ...new Set(
          tags
            .split(',')
            .map((t) => t.trim().toLowerCase())
            .filter(Boolean)
        ),
      ],
      notes: notes.trim(),
      favourite: initial?.favourite ?? false,
      visited: initial?.visited ?? false,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <FormField label="Web address" htmlFor="link-url" error={error} required>
        <Input
          id="link-url"
          type="url"
          inputMode="url"
          placeholder="https://"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          error={error}
          autoFocus
        />
      </FormField>
      <FormField label="Title" htmlFor="link-title">
        <Input
          id="link-title"
          placeholder="Leave empty to use the site name"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </FormField>
      <FormField label="What it is" htmlFor="link-description">
        <Input
          id="link-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Collection" htmlFor="link-collection">
          <Input
            id="link-collection"
            value={collection}
            onChange={(e) => setCollection(e.target.value)}
            list="link-collections"
          />
          <datalist id="link-collections">
            {collections.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </FormField>
        <FormField label="Tags (comma separated)" htmlFor="link-tags">
          <Input id="link-tags" value={tags} onChange={(e) => setTags(e.target.value)} />
        </FormField>
      </div>
      <FormField label="Notes" htmlFor="link-notes">
        <Textarea
          id="link-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </FormField>
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{initial ? 'Save' : 'Add link'}</Button>
      </div>
    </form>
  )
}
