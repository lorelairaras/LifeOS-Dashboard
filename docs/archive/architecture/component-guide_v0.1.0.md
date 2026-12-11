# Component Guide — LifeOS Portfolio Dashboard

**Version:** v0.1.0
**Date:** 2026-12-10
**Author:** Rory (drafted by Claude)
**Status:** Active

> Reusable components in `src/components/` and hooks in `src/hooks/`. Rule: these never import from
> `src/features/`, and hold no business logic. Feature pages pass in columns, groups and renderers.
> Colours come only from theme tokens (`src/styles/palette.ts`), never hex values in components.

---

## Database views

### `ViewSwitcher`
Table / Board tabs (`role="tablist"`, label "View"). Children render on the right as the toolbar
(filters, primary button).

```tsx
const [mode, setMode] = useViewMode('tasks')
<ViewSwitcher mode={mode} onChange={setMode}>
  <FilterSelect … /> <Button>Add Task</Button>
</ViewSwitcher>
```

Arrow keys, Home and End move between tabs (roving tabindex via `rovingKeyHandler`).

### `rovingKeyHandler(ids, current, select)` (`src/hooks/rovingKeys.ts`)
`onKeyDown` handler for a group of exclusive buttons (tabs, radios). Give the selected item
`tabIndex={0}` and the rest `-1`. Also used by the Settings theme picker.

### `useViewMode(page, fallback = 'table')`
Returns `[mode, setMode]`; stored in `localStorage` as `lifeos-view-<page>`.

### `DataTable<T>`
| Prop | Purpose |
|---|---|
| `rows`, `getRowId` | Data and stable keys |
| `columns: Column<T>[]` | `{ id, header, render, className? }`; use `className` for widths or `hidden md:table-cell` |
| `label` | Accessible table name (required) |
| `rowActions?` | Trailing cell; always visible on touch devices, shown on row hover/focus where the device can hover |
| `onAdd?`, `addLabel?` | Notion-style "+ New" row |
| `testId?` | For e2e selectors (`[data-testid=x] tbody tr`) |

The table has `min-width: 560px` and scrolls sideways inside its own `relative overflow-x-auto`
box, never the page (see BUG-UI-01).

### `BoardView<T>`
| Prop | Purpose |
|---|---|
| `items`, `getId` | Data |
| `groups: BoardGroup[]` | `{ id, label, tone? }`, one column each, in order |
| `getGroup(item)` | Which column an item belongs to |
| `renderCard(item)` | Card content, from the feature |
| `onAddInGroup?(groupId)` | "+ New" button per column (label `New in <group>`) |
| `label`, `testId?` | Accessible name, e2e hook |

### `FilterSelect<T>`
Native `<select>` styled as "Label: Value ▾"; `aria-label` is the label. Highlighted (mist) when
not on its first option.

---

## Page structure

### `PageHeader`
`title`, `description?`, `icon?: React.ElementType` (shown in a mist square), `action?`.
Title uses `.page-title` (Newsreader).

### `StatCard`
Property cell: label with icon, large value. `accent` maps to text tokens; optional `onClick`
renders it as a button.

### `EmptyState`
Left-aligned dashed panel with a message and an optional action.

---

## Tags and tone

### `tones.ts` → `Tone`, `toneClasses`
`default | success | warning | danger | info | purple` → token pairs (ok, ochre, bad, dusk, rose).
Used by `Badge` and by feature meta files (e.g. `features/tasks/taskMeta.ts`).

### `Badge`
`<Badge tone="success">Done</Badge>`

---

## App-wide

### `useTheme()`
`{ theme, setTheme, toggleTheme }`. Writes `data-theme` on `<html>`, the `theme-color` meta and
`localStorage['lifeos-theme']`. `index.html` applies the saved theme before first paint.

### `CommandPalette` + `openCommandPalette()`
Mounted once in `DashboardLayout`. Opens on Ctrl/⌘K or `openCommandPalette()` (fires the
`lifeos-open-palette` event). Combobox + listbox with arrow-key navigation.

### `button.utils.ts`
Variants `primary | secondary | danger | ghost`, sizes `sm | md | lg` (lg is 44px for touch).

---

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.1.0 | 2026-12-10 | Created: database views (ViewSwitcher, rovingKeyHandler, useViewMode, DataTable, BoardView, FilterSelect), PageHeader icon, StatCard, tones, useTheme, CommandPalette. |
