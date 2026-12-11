import BeforeAfter from '@/components/BeforeAfter'
import { benefits } from '@/features/portfolio/data/lifeosProduct'
import { ScatteredMockup, WorkspaceMockup } from '@/features/portfolio/mockups/ProductMockups'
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

      <div className="mt-20">
        <h3 className="font-display text-2xl font-medium text-ink sm:text-[1.75rem]">
          One week, before and after
        </h3>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-sec">
          Drag the handle, or focus it and use the arrow keys, to compare five scattered apps with
          one workspace.
        </p>
        <div className="mt-8">
          <BeforeAfter
            before={<ScatteredMockup />}
            after={<WorkspaceMockup />}
            beforeLabel="Before"
            afterLabel="With LifeOS"
            label="Compare scattered apps with LifeOS"
            initial={55}
          />
        </div>
      </div>
    </LandingSection>
  )
}
