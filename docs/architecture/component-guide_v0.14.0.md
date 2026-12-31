# Component Guide — LifeOS Portfolio Dashboard

**Version:** v0.14.0
**Date:** 2026-12-31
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
| `onMoveToGroup?(id, groupId)` | Turns on drag and drop. Each card gets a grip (`data-drag-handle`); dropping on another column calls this. Features show an Undo toast. The card's edit form stays the keyboard and touch way to move it. |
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
`extraItems?: PaletteItem[]` adds searchable entries (the dashboard passes one per page). With no
query, only the built-in commands show.

## Saving (LIFE-SAVE-001)

| Part | Use it for |
|---|---|
| `createStoredList` (`src/lib/storedList.ts`) | One saved list, safe with several tabs. Change it with a function of the newest rows. `useLocalCollection` and `PagesProvider` are built on it; do not write a list to browser storage directly |
| `useSaveEdit` | Saving an edited record: writes only edited fields, shows the message with Undo, and offers the other version on a conflict |
| `useDraft` | A form that keeps what was typed when the stored record changes |
| `useSavedText` | One saved text, such as a weekly review answer |
| `onClosing(save)` | Saving words typed a moment ago when the tab closes. Do not add a separate `beforeunload` listener: the closing check would run first |
| `SaveGuard` (`src/app/`) | Mounted once in `RootLayout`, inside `ToastProvider`. Tries refused saves again and warns before closing |
| `DeletedNotice` | Shown above a form or page whose record was deleted elsewhere |
| `important: true` on a toast | A message that offers someone's work back. It stays until closed. Add `onlyCopy: true` when the work is stored nowhere else, so closing the tab asks first |

---

## Home (`src/features/dashboard/`)

### `HomeWidgets` (LIFE-HOME-001)

Renders the Home blocks in the owner's order. Prop: `blocks: Record<HomeWidgetId, ReactNode>`. Holds edit mode (Customize home / Done), Up, Down, Hide, Show and Reset layout, a status message for each change, and focus handling. Layout logic is in `homeLayout.ts` (`normalizeHomeLayout`, `moveHomeWidget`, `setHomeWidgetHidden`); storage in `useHomeLayout()`.

## Pages (`src/features/pages/`)

Feature components, not reusable. Listed here because other features use their context.

### `ReferencePane` (LIFE-SPLIT-001)

A page shown for reading beside the page being edited. Props: `currentId` (excluded from the list), `pages`, `referenceId` (or null), `onChoose(id)`, `onClose()`. Renders a labelled `aside` ("Reading: title"), a "Page to read" select, an Open link and a Close button, and a read-only `PageEditor`. Focuses the select when opened with no page chosen. Links inside the page being read call `onChoose`.

`PageEditor` gained `readOnly` (no editing; pass a no-op `onSave`) and `onOpenPage(id)` (handle links to other pages instead of navigating).

### `PagesProvider` + `usePages()`
Wraps the dashboard layout. One shared page list for the sidebar tree, the list, the page view and
search. `createPage(input?) → Page` (sync, optimistic), `updatePage(id, changes)` (changes may be a function of the newest page; returns the page as it was, or undefined when it no longer exists),
`deletePage(id) → Promise<Page[]>` (removes sub-pages too and returns what it removed),
`restorePages(removed)` (puts them back, for Undo). Saves to `localStorage['lifeos-demo-pages-v1']`
synchronously. There is no server.

### `PageTree`
Sidebar tree with expand/collapse (open state in `lifeos-page-tree-open`), "Add a page inside",
and auto-expansion to the current page.

### `PageEditor` (lazy)
BlockNote editor (Ariakit UI) themed by `editorTheme.css` with LifeOS tokens. Mount with
`key={page.id}`. Saves 500 ms after typing stops, and on unmount and tab close.

### `IconPicker`
Emoji popover for a page icon. Escape or an outside click closes it and returns focus.

### `pageTree.ts`
Pure helpers: `childrenOf`, `descendantIds`, `ancestors`, `nextPosition`, `pageTitle`,
`pagePlainText`, `pageMatches`, `exportFileName`.

### `TemplatePicker` and `templates.ts`
`PAGE_TEMPLATES` holds six page templates (`name`, `icon`, `tags`, `title` with `{date}`, `content()` blocks); `templateTitle(t)` fills the date.
`TemplatePicker` shows them as `variant="grid"` (cards, blank page on wider screens) or `variant="chips"` (a compact row, Pages list and phones). Each item is a button named after the template.

### `PageEditor` `onFirstEdit`
Called once, on the first change the user makes (not on load or Markdown conversion). The page view uses it to hide the template picker.

### `importPages(pages, replaceId?)` (on `usePages()`)
Adds many pages in one save (LIFE-IMPORT-001). With `replaceId`, that page and its sub-pages are
removed in the same save. Returns `{ ok, removed }`; nothing changes when the browser refuses the
save. Undo for an import is `importPages(removed, rootId)`.

### `markdownImport.ts`
Pure planner: `planImport(entries, opts) → ImportPlan` (pages, counts, skipped files, blocking
reasons). `rewriteLinks` turns relative `.md` links into page links, leaving code, web links and
ambiguous paths alone. No storage or network access.

### `ImportFolderDialog`
Folder or file picker, preview, storage estimate, Replace option, import with Undo toast. Opened by
**Import folder** on the Pages list.

## Quick capture (`src/app/QuickCaptureDialog.tsx`)
App-level dialog for LIFE-INBOX-001. Opened by Alt+C, the sidebar row or the Ctrl+K action
(`lifeos-open-capture` window event). Tasks go to Tasks (`addTask` now returns the new Task);
notes and ideas become pages under a top-level **Inbox** page.

## Today (`src/features/today/`)

### `todayPlan.ts`
`buildTodayPlan(tasks, jobs, today)` returns `overdue`, `dueToday`, `suggested` (up to 3 when nothing is due) and `followUps` (overdue or within 7 days, active applications only). `relativeDayLabel` gives "yesterday", "in 3 days" and so on. Pure and unit-tested (TC-TD-001..005).

### `useDailyNote(date)`
Focus and reflection for one local date, stored in the `today-notes` demo list (last 90 days; included in backups).

## Brand and shared controls (`src/components/`)

### `LogoMark`
The LifeOS mark as inline SVG: four workspace tiles, one grown into a leaf. Uses the sage accent
tokens, so it follows light and dark mode. `size`, `className`, optional `title` (give one only
when no visible "LifeOS" text sits next to it). `public/favicon.svg` is the same drawing with
fixed light-theme colours; keep the two in step.

### `Tabs` + `tabPanelProps` (`tabs.utils.ts`)
Underlined tabs with arrow-key movement (roving tabindex). `tabs`, `value`, `onChange`, `label`,
`idBase`, optional right-side `children`. Give each panel `{...tabPanelProps(idBase, id)}` so
`aria-controls` and `aria-labelledby` line up.

### `RatingInput` / `RatingStars`
`RatingInput`: five stars as a radio group plus "No rating" (`value: number | null`, `onChange`,
`name`, `label`). `RatingStars`: read-only stars with an accessible "Rated N of 5" name.

## Icons, not emoji
The owner wants proper icons throughout; do not add emoji to the UI. Page icons are stored by
name and drawn by `PageIcon` from `src/features/pages/pageIcons.ts`; older pages that stored an
emoji map to the closest icon (unknown values show the plain page icon).

## Life collections

### Food (`src/features/food/`)
`useFood()` returns entries, meals, `logMeal(input) → undo` (adds the meal and updates the linked
entry's count, last-had date and status in one Undo), and add/update/delete. `suggestFood(entries,
meals, today)` is the pure rule set R1–R4 (LIFE-FOOD-001).

### Shelves (`src/features/shelves/`)
One generic page for personal lists: `ShelfPage({ config, icon })` with a `ShelfConfig` (kinds with
optional progress unit, status labels, wording, example items). `MUSIC` and `WATCH` configs in
`shelfConfigs.ts` power Music (LIFE-MUSIC-001) and Watch & Read (LIFE-WATCH-001).
`suggestFromShelf(config, items, today)` is the pure rule set S1–S4. A new shelf needs a config,
a page wrapper, a route, a sidebar entry and a `RULES`/`DEMO_LISTS` entry in `demoStore.ts`.

### Library (`src/features/library/`)
LIFE-LIB-001. `LibraryPage` groups saved links by collection with search, a collection filter and a
favourites toggle. `parseLinkList(text, existingUrls, collection)` in `linkImport.ts` is the pure
"Paste a list" parser (Markdown links, bare addresses, `#`/`►`/`▷` headings as collections,
duplicates skipped, 2,000-link cap). `webUrl()` is the one gate for clickable addresses: only
http and https pass. A pasted list is added with one `setRows` call so one Undo removes it all.

## Theming (`src/styles/palette.ts`, `src/hooks/useTheme.ts`)
Two independent choices: mode (`useTheme`: light or dark, `data-theme`) and colour theme
(`useColorTheme`: sage, ocean, plum, ember, graphite; `data-color`). A colour theme overrides only
grounds, lines and the accent (`colorOverrides`), so text and status colours keep their meaning.
`paletteFor(color, mode)` gives the full set; `palette.test.ts` enforces WCAG AA for every
combination and checks the first-paint copy in `index.html`. To add a theme: add it to
`colorThemes`, `colorThemeInfo`, `colorOverrides` and the `BG` map in `index.html`.

### `src/utils/relativeDays.ts`
`daysBetween(from, to)` on calendar days, `agoText(days)` ("3 days ago", "5 weeks ago",
"4 months ago"), `shortDate(iso)` ("3 Nov").

## Shared hooks and data (`src/hooks/`, `src/lib/`)

### `useHiddenModules`
`{ hidden, setHidden(path, hide) }`. Sidebar module paths the user has hidden, kept in localStorage and synced across tabs with `useSyncExternalStore`.

### `useLocalCollection<T>(name, seed)`
The whole data layer for a module: `{ rows, setRows, error, add, update, remove }`, saved to
`lifeos-demo-<name>-v1` after every change (the first render only reads). `add` fills `id`,
`createdAt`, `updatedAt`; `update` stamps `updatedAt`; `remove(id)` returns an undo function that
puts the row back at its old index. `error` is `SAVE_FAILED` when the browser refuses to store.
Replaces `useDemoSave` and the Supabase hooks (removed in v0.4.0).

### `SidePanel` (`src/components`)
`<SidePanel open title onClose recordKey?>{children}</SidePanel>`. Shows one record on the right
(LIFE-PANEL-001): from 1024 px a 440 px column with no overlay and no focus trap; it sets
`html[data-panel-open]` and the dashboard main area adds right padding, so the page stays usable
and nothing is hidden. Below 1024 px it fills the screen, is modal and keeps Tab inside. Escape inside it and the Close button call `onClose`. Focus goes
to the heading on open and when `recordKey` changes, and back to the opener on close. Holds no
record logic: `TaskPanel`, `JobPanel` and `ProjectPanel` (in their feature folders) wrap it with
the existing forms.

### `usePanelParam(name = 'open')`
`{ openId, open(id), close() }` for the record id in the address. Opening from closed adds a
history entry and switching replaces it; Close goes back when the panel was opened in the app.

### `useFrozenRow(id, row)`
Holds the row a form starts from while the user types, so changes elsewhere do not wipe unsaved
typing. `refresh()` takes a new copy (used after Undo).

### `revertIfUnchanged(before, saved)` (`src/lib/editUndo.ts`)
Builds a `useLocalCollection.update` updater for Undo after a save: restores the earlier values
only while every saved field still holds the saved value (lists compared by content).

### `ListView<T>` (`src/components`)
A compact list in labelled groups (LIFE-VIEWS-001). Props: `items`, `groups` (order kept, empty
groups hidden), `getGroup`, `getId`, `renderRow`, `label`. Each group is a heading plus a list named
by it. The page puts the open-in-panel button inside the row.

### `SearchFilter` (`src/components`)
Toolbar search box sized like `FilterSelect`, with a Clear button. Needs a `label` such as
"Search tasks".

### `SavedViewsBar` (`src/components`)
Saved views as `aria-pressed` buttons, each with a Delete button, plus "Save view" with a named
field whose error is announced. Optional `onClear` shows "Clear filters". Keeps focus on a nearby
control after saving, cancelling or deleting. No storage: the page passes in `useSavedViews`.

### `useSavedViews(page, spec)` (`src/hooks`) and `src/lib/savedViews.ts`
View (table, board or list), filters and saved views for one page, kept in localStorage
(`lifeos-view-<page>`, `lifeos-filters-<page>`, `lifeos-saved-views-<page>`). `spec` lists each
filter's default and allowed values and must be a module constant; stored values outside it are
ignored. Filters in `HIDDEN_IN_BOARD` (status) are ignored in Board view. The list follows changes
made in another tab. Returns `view`, `setView`, `filters`, `setFilter`, `clear`, `saved`, `active`, `save(name)`
(returns a message or null), `apply(id)`, `isFiltered` and `remove(id)` (returns an Undo that reports false when the view
cannot come back). The pure helpers
(`cleanFilters`, `parseSavedViews`, `nameProblem`, `matchingView`, `matchesSearch`, `dueGroup`) are
unit-tested.

### Accessibility (LIFE-A11Y-001)
- `BoardView` card handle: drag it, or press it (click, tap, Enter, Space) for a "Move to" list of
  the other columns. Pass `getLabel(item)` so the handle is announced as "Move <name> (now in
  <column>)". The list renders at the page root, follows scrolling, and returns focus to the
  handle on Escape or Tab; after a move, focus follows the card. The handle is a `div` with
  `role="button"` because Firefox does not start a drag from a `<button>`.
- `useMotion()` / `prefersReducedMotion()` (`src/hooks/useMotion.ts`): the Settings motion choice.
  In classes, use `motion-off:` and `motion-on:` (not Tailwind's `motion-reduce:` /
  `motion-safe:`), so both the device setting and the Settings choice apply.
- Visible text must start the accessible name (WCAG 2.5.3). A second click area for the same
  action is a plain element, not another button.

### Interface states (LIFE-STATES-001)
- `Notice` (`src/components`): inline message with tone (`info`, `warn`, `ok`), title, text and
  actions. Pass `role="alert"` for problems that need attention, `role="status"` for good news.
- `PageLoading`: Suspense fallback. Hidden for 300 ms, then "Loading page…", then after 8 s a
  slow-connection message with Reload. `fullScreen` for the first load.
- `RouteErrorBoundary` + `RouteErrorView`: wraps the dashboard `<Outlet>`; a failed download or a
  crash shows a message in the page area only and clears when `resetKey` (the path) changes.
  `isLoadError` (`src/lib/loadError.ts`) tells a failed download from other errors.
- `ConnectionNotices` (`src/app`): offline, back online, blocked-storage and full-storage notices at the
  top of the workspace. Uses `useOnlineStatus` and `storageStatus` (`src/lib/storageCheck.ts`,
  returns `ok`, `blocked` or `full`).
- `AppErrorScreen` (`src/app`): full-screen fallback set as `errorElement` on the home and
  dashboard routes, with Reload page and Back to home.
- `undoAdd(row)` (`useLocalCollection`): Undo for an "added" message; removes the row only if it
  is unchanged since it was added and returns false when it kept it.
- `focusFirstInvalid(form)` (`src/lib/formFocus.ts`): call after a refused submit to focus the
  first field with `aria-invalid`.
- `newId()` (`src/lib/storageCheck.ts`): ids that work without `crypto.randomUUID`.
- `CopyButton` reports a blocked clipboard ("Couldn't copy") and calls `onCopy` only on success.
- While the side panel is open full-screen on phones it sets `html[data-panel-modal]`, and toasts
  sit over the panel title, clear of the form and the Close button.

### `ToastProvider` + `useToast()`
`toast({ message, action?: { label, onClick } })`. At most three toasts, each closes after 6 s;
hover or focus pauses the timer. Ctrl/Cmd+Z runs the newest action unless the user is typing.
The region is `role="status"`, `aria-live="polite"`. Wraps the dashboard layout.

### `ShortcutsDialog` (`src/app`)
Lists every keyboard shortcut. Opens with Ctrl/Cmd+/, the sidebar "Keyboard shortcuts" row,
or the Ctrl+K action (window event `lifeos-open-shortcuts`).

### `BeforeAfter`
Props `before`, `after`, `beforeLabel`, `afterLabel`, `label`, `initial`. A wipe comparison driven
by a native range input (role `slider`), so mouse, touch and arrow keys all work.

### `TiltOnPointer`
Props `maxDeg` (default 4), `className`. Leans its child toward a mouse pointer with CSS
variables (no re-renders). Off for touch screens and reduced motion. Marked `data-tilt`.

### `demoStore.ts`
`readDemoList`, `writeDemoList`, `cleanRow` (per-module rules), `exportDemoData`, `importDemoData` (all or nothing), `startBlankWorkspace`, `clearDemoData`.

### `CommandPalette` `actions` and `run`
`actions` are listed first, with or without a query. An item with `run` calls it instead of navigating.

## Landing (`src/features/portfolio/`)

### `LandingSection`
Shell for a landing section: one `h2`, an optional lede, equal side edges, paper or sidebar tone.

### `mockups/ProductMockups`
Static, accessible pictures of real screens built from theme tokens (`role="img"` + label):
`WorkspaceMockup`, `PageEditorMockup`, `BoardMockup`, `PipelineMockup`, `ScatteredMockup` (the "before" scene). They follow light/dark.

### `button.utils.ts`
Variants `primary | secondary | danger | ghost`, sizes `sm | md | lg` (lg is 44px for touch).

---

## Changelog

| Version | Date | Change |
|---|---|---|
| v0.14.0 | 2026-12-31 | Added the Saving section (LIFE-SAVE-001). |
| v0.13.0 | 2026-12-11 | HomeWidgets and home layout helpers. |
| v0.12.0 | 2026-12-11 | ReferencePane; PageEditor readOnly and onOpenPage. |
| v0.11.0 | 2026-12-11 | Added board Move list, motion helpers and naming rules (LIFE-A11Y-001). |
| v0.10.0 | 2026-12-11 | Added interface state components and helpers (LIFE-STATES-001). |
| v0.9.0 | 2026-12-11 | Added ListView, SearchFilter, SavedViewsBar and useSavedViews (LIFE-VIEWS-001); ViewSwitcher has a List tab. |
| v0.8.0 | 2026-12-10 | Added SidePanel, usePanelParam, useFrozenRow and revertIfUnchanged (LIFE-PANEL-001). |
| v0.7.0 | 2026-12-10 | Added the link library and colour theming. |
| v0.6.0 | 2026-12-10 | Added LogoMark, Tabs, RatingInput, PageIcon and named page icons (no emoji), Food, the shelf engine (Music, Watch & Read) and relativeDays. |
| v0.5.0 | 2026-12-10 | Added importPages, markdownImport planner, ImportFolderDialog and QuickCaptureDialog. |
| v0.4.0 | 2026-12-10 | Frontend-only: added useLocalCollection, ToastProvider and useToast, ShortcutsDialog, BeforeAfter, TiltOnPointer, ScatteredMockup, BoardView `onMoveToGroup`; PagesProvider `restorePages`; removed useDemoSave and every auth and Supabase reference. |
| v0.3.0 | 2026-12-10 | Added TemplatePicker and templates, PageEditor onFirstEdit, Today helpers (todayPlan, useDailyNote), useHiddenModules, useDemoSave, demoStore, CommandPalette actions. |
| v0.2.0 | 2026-12-10 | Added CommandPalette `extraItems`, the Pages feature components (PagesProvider, PageTree, PageEditor, IconPicker, pageTree helpers) and landing LandingSection + ProductMockups. |
| v0.1.0 | 2026-12-10 | Created: database views (ViewSwitcher, rovingKeyHandler, useViewMode, DataTable, BoardView, FilterSelect), PageHeader icon, StatCard, tones, useTheme, CommandPalette. |
