import { useEffect, useRef } from 'react'
import type { Block, BlockNoteEditor, PartialBlock } from '@blocknote/core'
import { useCreateBlockNote } from '@blocknote/react'
import { useNavigate } from 'react-router-dom'
import { BlockNoteView } from '@blocknote/ariakit'
import '@blocknote/ariakit/style.css'
import '../editorTheme.css'
import { useTheme } from '@/hooks/useTheme'
import type { Page } from '@/types'
import { onClosing } from '@/lib/storedList'
import { nameMenus } from './nameMenus'
import { showBlocks } from './showBlocks'

const SAVE_DELAY_MS = 500

interface PageEditorProps {
  page: Page
  /**
   * Called (debounced) with the full block document after edits, and with the stored content (as
   * JSON) those edits started from. Returns false when the page no longer exists: the words then
   * stay here, and are saved when the page comes back.
   */
  onSave: (content: Block[], from: string) => boolean
  /** The page was deleted elsewhere: keep the words, save nothing. */
  deleted?: boolean
  /** Set to a function that saves unsaved typing at once. It returns whether any is left unsaved. */
  flushRef?: React.MutableRefObject<(() => boolean) | null>
  /** Hands the editor to the parent, e.g. for Markdown export. */
  onReady?: (editor: BlockNoteEditor) => void
  /** Called on the first change the user makes (not on load or conversion). */
  onFirstEdit?: () => void
  /** Show the page for reading only (the split-view reference pane): no editing, no saving. */
  readOnly?: boolean
  /** When set, a link to another page calls this instead of opening it in place. */
  onOpenPage?: (pageId: string) => void
}

/**
 * The block editor for one page. Mount it with `key={page.id}`: it reads the page
 * on mount, then owns the document until unmount (pending saves are flushed). Text saved by
 * another tab is taken in while nothing here is unsaved (LIFE-SAVE-001).
 */
export default function PageEditor({
  page,
  onSave,
  onReady,
  flushRef,
  onFirstEdit,
  deleted = false,
  readOnly = false,
  onOpenPage,
}: PageEditorProps) {
  const { theme } = useTheme()
  const initialContent =
    Array.isArray(page.content) && page.content.length > 0
      ? (page.content as PartialBlock[])
      : undefined

  const editor = useCreateBlockNote({
    initialContent,
    domAttributes: { editor: { 'aria-label': 'Page text', 'aria-multiline': 'true' } },
  })
  useEffect(nameMenus, [])

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onSaveRef = useRef(onSave)
  onSaveRef.current = onSave

  /** Typed here and not saved yet. */
  const dirty = useRef(false)
  const deletedRef = useRef(deleted)
  deletedRef.current = deleted
  const pageRef = useRef(page)
  pageRef.current = page
  // The stored content this editor last showed or saved, and the document as it was then.
  const stored = useRef(JSON.stringify(page.content))
  const shown = useRef('')

  const showLatest = () => {
    const { content } = pageRef.current
    const latest = JSON.stringify(content)
    if (latest === stored.current || !Array.isArray(content)) return
    stored.current = latest
    converting.current = true
    try {
      showBlocks(editor, content.length ? (content as PartialBlock[]) : [{ type: 'paragraph' }])
    } finally {
      converting.current = false
    }
    shown.current = JSON.stringify(editor.document)
  }

  const flush = (): boolean => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    if (!dirty.current || deletedRef.current) return dirty.current
    const content = editor.document
    const text = JSON.stringify(content)
    // Typed and taken back again: nothing to save, so another tab's text is not replaced.
    if (text === shown.current) {
      dirty.current = false
      showLatest()
      return false
    }
    if (!onSaveRef.current(content, stored.current)) return true
    dirty.current = false
    stored.current = text
    shown.current = text
    return false
  }
  if (flushRef) flushRef.current = flush

  // Pages migrated from plain-text notes: show their text as blocks. This is not an edit,
  // so it is not saved; content_md stays the source until the user really changes something.
  const converting = useRef(false)
  const edited = useRef(false)
  useEffect(() => {
    if (!page.content && page.contentMd) {
      const blocks = editor.tryParseMarkdownToBlocks(page.contentMd)
      if (blocks.length) {
        converting.current = true
        try {
          editor.replaceBlocks(editor.document, blocks)
        } finally {
          converting.current = false
        }
      }
    }
    shown.current = JSON.stringify(editor.document)
    onReady?.(editor)
    // Mount-only: the editor owns the document after this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor])

  // Another tab saved this page: show it, unless something typed here still has to be saved.
  useEffect(() => {
    if (!dirty.current) showLatest()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page.content])

  // A deleted page came back: save what was typed meanwhile.
  useEffect(() => {
    if (!deleted) flush()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deleted])

  // Save any pending edit when leaving the page or closing the tab.
  useEffect(() => {
    const stop = onClosing(flush)
    return () => {
      stop()
      flush()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor])

  // A plain click on a link to another LifeOS page opens it here, like Notion (imported notes
  // link to each other). Ctrl/Cmd/Shift-click and web links keep the browser's own behaviour.
  const navigate = useNavigate()
  const wrap = useRef<HTMLDivElement>(null)
  const onOpenPageRef = useRef(onOpenPage)
  onOpenPageRef.current = onOpenPage
  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const prefix = `${import.meta.env.BASE_URL}dashboard/pages/`
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as HTMLElement | null)?.closest('a[href]')
      const href = a?.getAttribute('href')
      if (!href) return
      const url = new URL(href, window.location.href)
      if (url.origin !== window.location.origin || !url.pathname.startsWith(prefix)) return
      e.preventDefault()
      e.stopPropagation()
      if (onOpenPageRef.current)
        onOpenPageRef.current(decodeURIComponent(url.pathname.slice(prefix.length)))
      else navigate(url.pathname.slice(import.meta.env.BASE_URL.length - 1))
    }
    el.addEventListener('click', onClick, true)
    return () => el.removeEventListener('click', onClick, true)
  }, [navigate])

  return (
    <div ref={wrap}>
      <BlockNoteView
        editor={editor}
        theme={theme}
        editable={!readOnly}
        data-testid={readOnly ? 'reference-editor' : 'page-editor'}
        onChange={() => {
          if (converting.current) return
          if (!edited.current) {
            edited.current = true
            onFirstEdit?.()
          }
          dirty.current = true
          if (timer.current) clearTimeout(timer.current)
          timer.current = setTimeout(flush, SAVE_DELAY_MS)
        }}
      />
    </div>
  )
}
