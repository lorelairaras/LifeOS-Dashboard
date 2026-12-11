// Home page layout (LIFE-HOME-001, UX-13): the order of the blocks on Home and which are hidden.
// Stored in this browser only.

export const HOME_WIDGETS = [
  { id: 'focus', label: 'Weekly focus', wide: true },
  { id: 'stats', label: 'Summary numbers', wide: true },
  { id: 'tasks', label: 'Recent tasks', wide: false },
  { id: 'prompts', label: 'Recent prompts', wide: false },
  { id: 'projects', label: 'Active projects', wide: false },
  { id: 'actions', label: 'Quick actions', wide: false },
] as const

export type HomeWidgetId = (typeof HOME_WIDGETS)[number]['id']

export interface HomeLayout {
  order: HomeWidgetId[]
  hidden: HomeWidgetId[]
}

export const HOME_LAYOUT_KEY = 'lifeos-home-layout'

const ALL_IDS: HomeWidgetId[] = HOME_WIDGETS.map((w) => w.id)
const isId = (v: unknown): v is HomeWidgetId =>
  typeof v === 'string' && (ALL_IDS as string[]).includes(v)

export const DEFAULT_HOME_LAYOUT: HomeLayout = { order: [...ALL_IDS], hidden: [] }

/**
 * Makes any stored value safe to use: unknown or repeated blocks are dropped, and blocks added
 * in a later version are placed where they appear in the default order.
 */
export function normalizeHomeLayout(value: unknown): HomeLayout {
  const raw = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>
  const order = Array.isArray(raw.order) ? [...new Set(raw.order.filter(isId))] : []
  for (const id of ALL_IDS) {
    if (!order.includes(id)) {
      const before = ALL_IDS.slice(0, ALL_IDS.indexOf(id)).filter((x) => order.includes(x))
      const after = before.length ? order.indexOf(before[before.length - 1]) + 1 : 0
      order.splice(after, 0, id)
    }
  }
  const hidden = Array.isArray(raw.hidden) ? [...new Set(raw.hidden.filter(isId))] : []
  return { order, hidden }
}

/** Moves a block one place up (-1) or down (+1) among the visible blocks. */
export function moveHomeWidget(layout: HomeLayout, id: HomeWidgetId, step: -1 | 1): HomeLayout {
  const visible = layout.order.filter((x) => !layout.hidden.includes(x))
  const i = visible.indexOf(id)
  const j = i + step
  if (i < 0 || j < 0 || j >= visible.length) return layout
  const other = visible[j]
  const order = [...layout.order]
  const a = order.indexOf(id)
  const b = order.indexOf(other)
  ;[order[a], order[b]] = [order[b], order[a]]
  return { ...layout, order }
}

export function setHomeWidgetHidden(
  layout: HomeLayout,
  id: HomeWidgetId,
  hidden: boolean
): HomeLayout {
  const rest = layout.hidden.filter((x) => x !== id)
  return { ...layout, hidden: hidden ? [...rest, id] : rest }
}
