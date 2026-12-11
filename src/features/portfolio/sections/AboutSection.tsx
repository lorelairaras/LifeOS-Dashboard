import LandingSection from './LandingSection'

const facts = [
  { label: 'What it is', value: 'Public landing and a private workspace' },
  { label: 'Built with', value: 'React, TypeScript, Tailwind' },
  { label: 'Runs on', value: 'Your browser, published on GitHub Pages' },
  { label: 'Made by', value: 'Rory, Philippines' },
]

export default function AboutSection() {
  return (
    <LandingSection id="about" title="Why LifeOS exists">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="space-y-5 text-[17px] leading-[1.7] text-sec lg:col-span-7">
          <p>
            Most portfolios go stale because they only show work. A site nobody uses gets no upkeep.
            LifeOS is the front door to a workspace its maker opens every day, so it stays current.
          </p>
          <p>
            Rory is a frontend developer and business analyst who cares about the requirements doc
            and the test plan as much as the code. Every feature here starts as a written spec with
            numbered requirements and is not called done until its tests pass.
          </p>
          <p>
            It runs on free tiers only, so anyone can fork it and run their own copy without a bill.
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 self-start border-t border-line pt-6 lg:col-span-4 lg:col-start-9 lg:grid-cols-1">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="text-sm text-muted">{f.label}</dt>
              <dd className="mt-0.5 font-medium text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </LandingSection>
  )
}
