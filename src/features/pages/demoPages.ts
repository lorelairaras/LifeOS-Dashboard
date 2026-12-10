import type { Page } from '@/types'
import { DEMO_NOTES } from '@/data/mockData'

/** Builds a BlockNote paragraph/heading block (the stored JSON shape). */
const text = (t: string, styles: Record<string, boolean> = {}) => ({ type: 'text', text: t, styles })
const block = (type: string, content: string, props: Record<string, unknown> = {}) => ({
  type,
  props,
  content: [text(content)],
  children: [],
})

const now = new Date().toISOString()

const welcomeContent = [
  block('heading', 'Welcome to your workspace', { level: 2 }),
  block(
    'paragraph',
    'Pages hold anything: notes, plans, meeting write-ups. Type / for headings, lists, to-dos, quotes and code.'
  ),
  block('checkListItem', 'Open “Career” in the sidebar and look at its sub-pages', { checked: false }),
  block('checkListItem', 'Add a sub-page with the + next to any page', { checked: false }),
  block('checkListItem', 'Export a page as Markdown with the Export button', { checked: false }),
  block('quote', 'In demo mode your pages are kept in this browser, so they survive a reload.'),
]

const careerContent = [
  block('paragraph', 'Everything for the job search: prep notes, stories, and follow-ups.'),
  block('bulletListItem', 'Interview prep sits under this page'),
  block('bulletListItem', 'Applications live in the Job Tracker'),
]

/** Demo seed: a welcome page, a Career section with nested notes, and the former notes. */
export function buildDemoPages(): Page[] {
  const base = (p: Partial<Page> & Pick<Page, 'id' | 'title'>): Page => ({
    parentId: null,
    icon: null,
    content: null,
    contentMd: null,
    tags: [],
    position: 0,
    createdAt: now,
    updatedAt: now,
    ...p,
  })

  const fromNotes = DEMO_NOTES.map((note, i) =>
    base({
      id: note.id,
      title: note.title,
      contentMd: note.content,
      tags: note.tags,
      // Career notes nest under the Career page to show the tree.
      parentId: note.tags.includes('career') ? 'demo-page-career' : null,
      position: 10 + i,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
    })
  )

  return [
    base({ id: 'demo-page-welcome', title: 'Getting started', icon: 'sparkles', content: welcomeContent, position: 0 }),
    base({ id: 'demo-page-career', title: 'Career', icon: 'briefcase', content: careerContent, tags: ['career'], position: 1 }),
    ...fromNotes,
  ]
}
