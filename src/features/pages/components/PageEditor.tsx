import { useEffect, useRef } from 'react'
import type { Block, BlockNoteEditor, PartialBlock } from '@blocknote/core'
import { useCreateBlockNote } from '@blocknote/react'
import { useNavigate } from 'react-router-dom'
import { BlockNoteView } from '@blocknote/ariakit'
import '@blocknote/ariakit/style.css'
import '../editorTheme.css'
import { useTheme } from '@/hooks/useTheme'
import type { Page } from '@/types'

const SAVE_DELAY_MS = 500

interface PageEditorProps {
  page: Page
  /** Called (debounced) with the full block document after edits. */
  onSave: (content: Block[]) => void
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
 * only on mount, then owns the document until unmount (pending saves are flushed).
 */
export default function PageEditor({
  page,
  onSave,
  onReady,
  onFirstEdit,
  readOnly = false,
  onOpenPage,
}: PageEditorProps) {
  const { theme } = useTheme()
  const initialContent =
    Array.isArray(page.content) && page.content.length > 0
      ? (page.content as PartialBlock[])
      : undefined

  const editor = useCreateBlockNote({ initialContent })

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const onSaveRef = useRef(onSave)
  onSaveRef.current = onSave

  const flush = () => {
    if (timer.current) {
      clearTimeout(timer.current)
      timer.current = null
      onSaveRef.current(editor.document)
    }
  }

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
    onReady?.(editor)
    // Mount-only: the editor owns the document after this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor])

  // Save any pending edit when leaving the page or closing the tab.
  useEffect(() => {
    window.addEventListener('beforeunload', flush)
    return () => {
      window.removeEventListener('beforeunload', flush)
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
          if (timer.current) clearTimeout(timer.current)
          timer.current = setTimeout(() => {
            timer.current = null
            onSaveRef.current(editor.document)
          }, SAVE_DELAY_MS)
        }}
      />
    </div>
  )
}
