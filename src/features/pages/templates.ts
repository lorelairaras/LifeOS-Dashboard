// ============================================================
// Page templates: ready-made starting points for common pages.
// Content is BlockNote's stored JSON; BlockNote assigns block ids on load.
// To add a template, add one entry to PAGE_TEMPLATES.
// ============================================================

const text = (t: string) => ({ type: 'text', text: t, styles: {} })
const b = (type: string, content = '', props: Record<string, unknown> = {}) => ({
  type,
  props,
  content: content ? [text(content)] : [],
  children: [],
})
const h = (t: string) => b('heading', t, { level: 2 })
const todo = (t: string) => b('checkListItem', t, { checked: false })
const bullet = (t: string) => b('bulletListItem', t)
const p = (t = '') => b('paragraph', t)

export interface PageTemplate {
  id: string
  name: string
  icon: string
  /** One line shown on the picker. */
  description: string
  /** Title for the new page; `{date}` becomes today's date. */
  title: string
  tags: string[]
  content: () => unknown[]
}

export const PAGE_TEMPLATES: PageTemplate[] = [
  {
    id: 'meeting',
    name: 'Meeting notes',
    icon: 'calendar',
    description: 'Agenda, notes, decisions and action items',
    title: 'Meeting – {date}',
    tags: ['meeting'],
    content: () => [h('Attendees'), bullet(''), h('Agenda'), bullet(''), h('Notes'), p(), h('Decisions'), bullet(''), h('Action items'), todo('')],
  },
  {
    id: 'weekly-plan',
    name: 'Weekly plan',
    icon: 'target',
    description: 'Three priorities, the week’s schedule and a look back',
    title: 'Week of {date}',
    tags: ['planning'],
    content: () => [
      h('Top three this week'),
      todo(''),
      todo(''),
      todo(''),
      h('Schedule'),
      bullet('Mon'),
      bullet('Tue'),
      bullet('Wed'),
      bullet('Thu'),
      bullet('Fri'),
      h('Looking back'),
      p('What went well, what got in the way, what to change.'),
    ],
  },
  {
    id: 'project-brief',
    name: 'Project brief',
    icon: 'rocket',
    description: 'Problem, goal, scope and first steps',
    title: 'Project brief',
    tags: ['project'],
    content: () => [
      h('Problem'),
      p('Who has it, and what does it cost them today?'),
      h('Goal'),
      p('What does done look like? How will we know?'),
      h('In scope'),
      bullet(''),
      h('Out of scope'),
      bullet(''),
      h('First steps'),
      todo(''),
    ],
  },
  {
    id: 'interview-prep',
    name: 'Interview prep',
    icon: 'briefcase',
    description: 'Company research, stories to tell and questions to ask',
    title: 'Interview prep – ',
    tags: ['career'],
    content: () => [
      h('About the company'),
      bullet('What they sell, and to whom'),
      bullet('Why this role is open'),
      h('Stories to tell (situation, task, action, result)'),
      todo(''),
      h('Questions to ask them'),
      bullet(''),
      h('After the interview'),
      p('How it went, and the follow-up date.'),
    ],
  },
  {
    id: 'reading-notes',
    name: 'Reading notes',
    icon: 'book-open',
    description: 'Key ideas, quotes and what to try',
    title: 'Notes on ',
    tags: ['reading'],
    content: () => [h('Key ideas'), bullet(''), h('Quotes'), b('quote'), h('What I will try'), todo('')],
  },
  {
    id: 'daily-journal',
    name: 'Daily journal',
    icon: 'leaf',
    description: 'A short morning plan and evening note',
    title: '{date}',
    tags: ['journal'],
    content: () => [h('Today I want to'), todo(''), h('Grateful for'), bullet(''), h('Evening note'), p()],
  },
]

/** Today's date as a short, readable string for template titles. */
export function templateTitle(t: PageTemplate, now = new Date()): string {
  const date = now.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
  return t.title.replace('{date}', date)
}
