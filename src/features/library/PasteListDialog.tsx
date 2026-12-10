import { useDeferredValue, useMemo, useState } from 'react'
import Button from '@/components/Button'
import FormField from '@/components/FormField'
import Input from '@/components/Input'
import Textarea from '@/components/Textarea'
import { MAX_IMPORT_LINKS, parseLinkList, type ParsedLink } from './linkImport'

interface PasteListDialogProps {
  existingUrls: string[]
  collections: string[]
  onImport: (links: ParsedLink[]) => void
  onCancel: () => void
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** Paste a list (FR-LIB-06): Markdown or plain text in, a preview, then one click to add. */
export default function PasteListDialog({
  existingUrls,
  collections,
  onImport,
  onCancel,
}: PasteListDialogProps) {
  const [text, setText] = useState('')
  const [collection, setCollection] = useState('')
  // Parse behind typing, so a very large paste never blocks the text box.
  const deferredText = useDeferredValue(text)
  const result = useMemo(
    () => parseLinkList(deferredText, existingUrls, collection),
    [deferredText, existingUrls, collection]
  )
  const groups = useMemo(() => {
    const m = new Map<string, number>()
    for (const l of result.links) m.set(l.collection, (m.get(l.collection) ?? 0) + 1)
    return [...m.entries()]
  }, [result.links])
  const n = result.links.length

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (n) onImport(result.links)
      }}
    >
      <FormField label="Paste links" htmlFor="paste-text">
        <Textarea
          id="paste-text"
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={
            '* [Site name](https://example.org) - What it is\n▷ Section heading\nhttps://example.com'
          }
          className="font-mono text-xs"
          autoFocus
        />
      </FormField>
      <p className="text-xs text-muted">
        Markdown link lists and plain addresses both work. Headings (#, ►, ▷) become collections.
        Only web addresses (http and https) are added.
      </p>
      <FormField label="Put everything in one collection (optional)" htmlFor="paste-collection">
        <Input
          id="paste-collection"
          value={collection}
          onChange={(e) => setCollection(e.target.value)}
          list="paste-collections"
        />
        <datalist id="paste-collections">
          {collections.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </FormField>

      <div
        role="status"
        aria-live="polite"
        className="rounded-lg border border-line bg-sidebar p-3 text-sm"
      >
        {text.trim() === '' ? (
          <span className="text-muted">Paste some text to see what will be added.</span>
        ) : (
          <>
            <p className="font-medium text-ink">
              {n ? `${plural(n, 'link')} found` : 'No new web links found'}
              {result.duplicates > 0 && (
                <span className="font-normal text-sec">
                  {' '}
                  ({plural(result.duplicates, 'duplicate')} skipped)
                </span>
              )}
            </p>
            {result.overLimit > 0 && (
              <p className="mt-1 text-ochre">
                Only the first {MAX_IMPORT_LINKS.toLocaleString('en-GB')} are added;{' '}
                {plural(result.overLimit, 'more link')} left out. Paste the rest separately.
              </p>
            )}
            {groups.length > 0 && (
              <ul className="mt-2 space-y-0.5 text-xs text-sec">
                {groups.slice(0, 8).map(([name, count]) => (
                  <li key={name}>
                    {name || 'No collection'}: {count}
                  </li>
                ))}
                {groups.length > 8 && <li>and {plural(groups.length - 8, 'more collection')}</li>}
              </ul>
            )}
          </>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={n === 0}>
          {n ? `Add ${plural(n, 'link')}` : 'Add links'}
        </Button>
      </div>
    </form>
  )
}
