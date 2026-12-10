import { benefits } from '@/features/portfolio/data/lifeosProduct'
import LandingSection from './LandingSection'

export default function HowItHelpsSection() {
  return (
    <LandingSection
      id="how"
      tone="sidebar"
      title="Why it gets used, not abandoned"
      lede="Most personal dashboards are dropped within a week. LifeOS is built around three habits that keep it open."
    >
      <dl className="grid gap-10 md:grid-cols-3 md:gap-12">
        {benefits.map((b) => (
          <div key={b.id} className="border-t-2 border-sage pt-5">
            <dt className="flex items-center gap-2.5 text-lg font-medium text-ink">
              <b.icon size={18} strokeWidth={1.75} className="text-sage" aria-hidden="true" />
              {b.outcome}
            </dt>
            <dd className="mt-2.5 text-[15px] leading-relaxed text-sec">{b.detail}</dd>
          </div>
        ))}
      </dl>
    </LandingSection>
  )
}
