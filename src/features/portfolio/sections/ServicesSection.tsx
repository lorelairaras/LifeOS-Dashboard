import { Check } from 'lucide-react'
import { services } from '@/features/portfolio/data/servicesData'
import LandingSection from './LandingSection'

export default function ServicesSection() {
  return (
    <LandingSection
      id="services"
      title="Work I can do for you"
      lede="LifeOS is the proof of work. The same approach, applied to your project, from one page to a full system."
    >
      <ul
        className="grid gap-x-12 border-t border-line md:grid-cols-2"
        role="list"
        aria-label="Services offered"
      >
        {services.map((service) => (
          <li key={service.id} className="border-b border-line py-8">
            <article aria-labelledby={`svc-${service.id}`} className="flex gap-4">
              <service.icon
                size={20}
                strokeWidth={1.75}
                className="mt-1 shrink-0 text-sage"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 id={`svc-${service.id}`} className="text-lg font-medium text-ink">
                    {service.title}
                  </h3>
                  <span className="rounded bg-mist px-1.5 py-px text-xs text-accent">
                    {service.tag}
                  </span>
                </div>
                <p className="mt-1.5 text-[15px] leading-relaxed text-sec">{service.benefit}</p>
                <ul className="mt-4 space-y-1.5" role="list">
                  {service.capabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-2 text-sm text-sec">
                      <Check size={14} className="mt-0.5 shrink-0 text-ok" aria-hidden="true" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
                {service.note && (
                  <p className="mt-4 border-l-2 border-ochre pl-3 text-sm leading-relaxed text-sec">
                    {service.note}
                  </p>
                )}
              </div>
            </article>
          </li>
        ))}
      </ul>

      <p className="mt-10 text-[15px] text-sec">
        Have something in mind?{' '}
        <a
          href="#contact"
          className="font-medium text-sage underline decoration-sage/40 underline-offset-4 hover:decoration-sage"
        >
          Start a conversation
        </a>
      </p>
    </LandingSection>
  )
}
