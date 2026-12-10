import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { modules } from '@/features/portfolio/data/lifeosProduct'
import { BoardMockup, PageEditorMockup, PipelineMockup } from '@/features/portfolio/mockups/ProductMockups'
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
      <div className="flex flex-col gap-20 sm:gap-28">
        {spotlights.map((s, i) => (
          <article key={s.id} aria-labelledby={`spot-${s.id}`} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className={`lg:col-span-5 ${i % 2 === 1 ? 'lg:order-2' : ''}`}>
              <h3 id={`spot-${s.id}`} className="font-display text-2xl font-medium text-ink sm:text-[1.75rem]">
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
            <div className={`min-w-0 lg:col-span-7 ${i % 2 === 1 ? 'lg:order-1' : ''}`}>{s.mockup}</div>
          </article>
        ))}
      </div>

      <h3 className="mt-24 text-sm font-semibold text-ink">Everything in the sidebar</h3>
      {/*
        Accordion on wide screens with a mouse: each module is a panel that opens on hover or keyboard focus,
        showing its summary. Without a mouse, or below 1024px, it is a plain list with every summary visible, so nothing
        depends on hover. Panels grow with flex-grow, which reduced motion turns into an instant change.
      */}
      <ul
        className="mt-4 grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-3 hlg:flex hlg:h-48 hlg:gap-2 hlg:border-t-0"
        role="list"
        aria-label="LifeOS modules"
      >
        {modules.map((m) => (
          <li
            key={m.id}
            className="group border-b border-line py-5 sm:pr-8 hlg:min-w-0 hlg:flex-1 hlg:border-b-0 hlg:py-0 hlg:pr-0 hlg:transition-[flex-grow] hlg:duration-500 hlg:ease-out hlg:hover:flex-[3] hlg:focus-within:flex-[3] motion-reduce:transition-none"
          >
            <a
              href={`${base}dashboard/${m.route}`}
              className="flex gap-3 hlg:relative hlg:h-full hlg:flex-col hlg:justify-start hlg:gap-10 hlg:overflow-hidden hlg:rounded-panel hlg:border hlg:border-line hlg:bg-paper hlg:p-4 hlg:transition-colors hlg:group-hover:border-sage/50 hlg:group-hover:bg-mist/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sage"
            >
              <m.icon
                size={18}
                strokeWidth={1.75}
                className="mt-0.5 shrink-0 text-sage hlg:h-7 hlg:w-7"
                aria-hidden="true"
              />
              <span className="min-w-0 hlg:w-full">
                <span className="block font-medium text-ink group-hover:underline group-hover:underline-offset-4 hlg:truncate hlg:text-lg hlg:group-hover:no-underline">
                  {m.name}
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-sec hlg:w-52 hlg:opacity-0 hlg:transition-opacity hlg:duration-300 hlg:group-focus-within:opacity-100 hlg:group-hover:opacity-100">
                  {m.summary}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </LandingSection>
  )
}
