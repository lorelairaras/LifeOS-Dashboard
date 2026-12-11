import {
  ListChecks,
  Sparkles,
  Briefcase,
  Wallet,
  FolderKanban,
  Flame,
  FileText,
  Gauge,
  ShieldCheck,
  Repeat,
} from 'lucide-react'
import type { ProductModule, ProductBenefit } from '@/types'

// ============================================================
// LifeOS product copy for the public landing page.
// The subject is the product (what it does, how it helps),
// not a resume. Edit copy here, not in the JSX layout.
// ============================================================

/** One-line value proposition shown in the hero. */
export const valueProposition =
  'Pages you can nest and write in, a task board, a job pipeline, budget and habits, in one quiet workspace that opens in your browser.'

/** Short "what it is" line for the hero eyebrow / meta. */
export const productTagline = 'A personal dashboard for getting things done.'

/** The seven modules, in plain product language, for the "What it does" tour. */
export const modules: ProductModule[] = [
  {
    id: 'tasks',
    name: 'Tasks',
    summary:
      'Capture what needs doing, set priorities, and clear your list without a growing backlog.',
    route: 'tasks',
    icon: ListChecks,
  },
  {
    id: 'prompts',
    name: 'Prompts',
    summary: 'Save your best AI prompts so good work is repeatable instead of retyped each time.',
    route: 'prompts',
    icon: Sparkles,
  },
  {
    id: 'jobs',
    name: 'Job Tracker',
    summary: 'Track every application from saved to offer, with follow-up dates so nothing slips.',
    route: 'jobs',
    icon: Briefcase,
  },
  {
    id: 'budget',
    name: 'Budget',
    summary: 'See income and spending at a glance so money decisions use real numbers.',
    route: 'budget',
    icon: Wallet,
  },
  {
    id: 'projects',
    name: 'Projects',
    summary:
      'Keep side projects moving with the problem, stack, lessons, and next steps in one place.',
    route: 'projects',
    icon: FolderKanban,
  },
  {
    id: 'habits',
    name: 'Habits',
    summary: 'Build streaks with a simple check-a-day grid that makes consistency easy to see.',
    route: 'habits',
    icon: Flame,
  },
  {
    id: 'pages',
    name: 'Pages',
    summary:
      'Nested pages with a block editor: headings, to-dos, quotes and code, searchable and exportable as Markdown.',
    route: 'pages',
    icon: FileText,
  },
]

/** Feature-to-outcome mapping for the "How it helps" block. */
export const benefits: ProductBenefit[] = [
  {
    id: 'one-place',
    outcome: 'Everything in one place',
    detail:
      'Stop jumping between a to-do app, a notes app, a spreadsheet, and a job tracker. LifeOS keeps seven tools under one sidebar and one search.',
    icon: Gauge,
  },
  {
    id: 'low-friction',
    outcome: 'Built to use every day',
    detail:
      'Ctrl+K search, keyboard-first views and a calm light or dark theme make it quick to open and easy to scan, so it stays useful instead of going unused.',
    icon: Repeat,
  },
  {
    id: 'private-by-default',
    outcome: 'Private by default',
    detail:
      'Everything you write is saved in your own browser and never sent to a server. The sample content uses a made-up persona, and you can download a backup or clear it all from Settings.',
    icon: ShieldCheck,
  },
]
