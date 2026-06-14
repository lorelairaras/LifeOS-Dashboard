import {
  ListChecks,
  Sparkles,
  Briefcase,
  Wallet,
  FolderKanban,
  Flame,
  BookOpen,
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
  'One app to run your day instead of seven: tasks, prompts, job applications, budget, projects, habits, and notes, all in one place.'

/** Short "what it is" line for the hero eyebrow / meta. */
export const productTagline = 'A personal dashboard for getting things done.'

/** The seven modules, in plain product language, for the "What it does" tour. */
export const modules: ProductModule[] = [
  {
    id: 'tasks',
    name: 'Tasks',
    summary: 'Capture what needs doing, set priorities, and clear your list without a growing backlog.',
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
    summary: 'Keep side projects moving with the problem, stack, lessons, and next steps in one place.',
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
    id: 'notes',
    name: 'Notes',
    summary: 'A searchable, tagged place for the notes and snippets you keep losing.',
    route: 'vault',
    icon: BookOpen,
  },
]

/** Feature-to-outcome mapping for the "How it helps" block. */
export const benefits: ProductBenefit[] = [
  {
    id: 'one-place',
    outcome: 'Everything in one place',
    detail:
      'Stop jumping between a to-do app, a notes app, a spreadsheet, and a job tracker. LifeOS brings seven tools together under one layout and one login.',
    icon: Gauge,
  },
  {
    id: 'low-friction',
    outcome: 'Built to use every day',
    detail:
      'A fast command palette and a clean dark layout make it quick to open and easy to scan, so it stays useful instead of going unused.',
    icon: Repeat,
  },
  {
    id: 'private-by-default',
    outcome: 'Private by default',
    detail:
      'The public page is just a showcase. Your real data sits behind login, and the demo uses a made-up persona, so no real personal information is shown.',
    icon: ShieldCheck,
  },
]
