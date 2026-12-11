import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { modules } from '@/features/portfolio/data/lifeosProduct'
import {
  BoardMockup,
  PageEditorMockup,
  PipelineMockup,
} from '@/features/portfolio/mockups/ProductMockups'
import ConnectedViewsDemo from '@/features/portfolio/mockups/ConnectedViewsDemo'
import LandingSection from './LandingSection'

interface Spotlight {
  id: string
  title: string
  body: string
  facts: string[]
  route: string
  linkLabel: string
  mockup: ReactNode
}

const spotlights: Spotlight[] = [
  {
    id: 'pages',
    title: 'Write in pages that nest',
    body: 'Put a page inside a page as deep as you need. Type / for headings, to-dos, quotes, code and tables.',
    facts: ['Saves as you type', 'Search finds words inside pages', 'Export any page as Markdown'],
    route: 'pages',
    linkLabel: 'Open Pages',
    mockup: <PageEditorMockup />,
  },
  {
    id: 'tasks',
    title: 'Plan the week on a board',
    body: 'Every list works as a table or a board. Switch views in one click and tick things off where you see them.',
    facts: ['Table and board views', 'Due dates that flag today', 'Priorities and status tags'],
    route: 'tasks',
    linkLabel: 'Open Tasks',
    mockup: <BoardMockup />,
  },
  {
    id: 'jobs',
    title: 'Keep a job search moving',
    body: 'Track each application from saved to offer, with overdue follow-ups flagged so nothing slips.',
    facts: ['Pipeline by stage', 'Follow-up reminders', 'Notes per application'],
    route: 'jobs',
    linkLabel: 'Open Job Tracker',
    mockup: <PipelineMockup />,
  },
]

export default function WhatItDoesSection() {
  const base = import.meta.env.BASE_URL
  return (
    <LandingSection
      id="what"
      title="What it does"
      lede="Seven tools share one sidebar and one look, with Ctrl+K to jump anywhere. These three carry most of the day."
    >
      <div className="flex flex-col gap-16 sm:gap-20">
        {spotlights.map((s, i) => (
          <article
            key={s.id}
            aria-labelledby={`spot-${s.id}`}
            className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14"
          >
            <div className={`lg:col-span-5 ${i % 2 === 1 ? 'lg:order-2' : ''}`}>
              <h3
                id={`spot-${s.id}`}
                className="font-display text-2xl font-medium text-ink sm:text-[1.75rem]"
              >
                {s.title}
              </h3>
              <p className="mt-3 max-w-md text-base leading-relaxed text-sec">{s.body}</p>
              <ul className="mt-5 space-y-2" role="list">
                {s.facts.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-[15px] text-ink">
                    <Check size={15} className="shrink-0 text-sage" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href={`${base}dashboard/${s.route}`}
                className="mt-6 inline-block text-[15px] font-medium text-sage underline decoration-sage/40 underline-offset-4 transition-colors hover:decoration-sage"
              >
                {s.linkLabel}
              </a>
            </div>
            <div className={`min-w-0 lg:col-span-7 ${i % 2 === 1 ? 'lg:order-1' : ''}`}>
              {s.mockup}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-20 grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <h3 className="font-display text-2xl font-medium text-ink sm:text-[1.75rem]">
            One set of records, any view
          </h3>
          <p className="mt-3 max-w-md text-base leading-relaxed text-sec">
            A task is stored once. The board, the table and the list are ways of looking at it, so a
            change in one shows in all of them. Try it: switch views, then change a status.
          </p>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <ConnectedViewsDemo />
        </div>
      </div>

      <h3 className="mt-20 text-sm font-semibold text-ink">Everything in the sidebar</h3>
      <ul
        className="mt-4 grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-3"
        role="list"
        aria-label="LifeOS modules"
      >
        {modules.map((m) => (
          <li key={m.id} className="border-b border-line">
            <a
              href={`${base}dashboard/${m.route}`}
              className="group flex gap-3 py-4 sm:pr-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sage"
            >
              <m.icon
                size={18}
                strokeWidth={1.75}
                className="mt-0.5 shrink-0 text-sage"
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block font-medium text-ink group-hover:underline group-hover:underline-offset-4">
                  {m.name}
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-sec">{m.summary}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </LandingSection>
  )
}
