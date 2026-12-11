import { Github, ExternalLink } from 'lucide-react'
import { caseStudies } from '@/features/portfolio/data/portfolioData'
import LandingSection from './LandingSection'

export default function CaseStudiesSection() {
  return (
    <LandingSection
      id="case-studies"
      tone="sidebar"
      title="How it was built"
      lede="The problem, the decision, and the checks that keep it working."
    >
      <div className="flex flex-col gap-16">
        {caseStudies.map((cs) => (
          <article
            key={cs.id}
            aria-labelledby={`cs-${cs.id}`}
            className="grid gap-10 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              <h3 id={`cs-${cs.id}`} className="font-display text-2xl font-medium text-ink">
                {cs.title}
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-sec">{cs.summary}</p>
              <dl className="mt-6 space-y-5">
                <div>
                  <dt className="text-sm font-semibold text-ink">The problem</dt>
                  <dd className="mt-1 text-[15px] leading-relaxed text-sec">{cs.problem}</dd>
                </div>
                <div>
                  <dt className="text-sm font-semibold text-ink">The decision</dt>
                  <dd className="mt-1 text-[15px] leading-relaxed text-sec">{cs.solution}</dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap gap-4 text-sm">
                {cs.githubUrl && (
                  <a
                    href={cs.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-sage underline decoration-sage/40 underline-offset-4 hover:decoration-sage"
                  >
                    <Github size={15} aria-hidden="true" />
                    Read the source
                  </a>
                )}
                {cs.liveDemoUrl && cs.liveDemoUrl !== '#' && (
                  <a
                    href={cs.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-sage underline decoration-sage/40 underline-offset-4 hover:decoration-sage"
                  >
                    <ExternalLink size={15} aria-hidden="true" />
                    Open the live site
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-7">
              {cs.process && cs.process.length > 0 && (
                <ol className="mb-8 border-t border-line" aria-label="How it was made">
                  {cs.process.map((p, i) => (
                    <li key={p.step} className="flex gap-4 border-b border-line py-4">
                      <span
                        aria-hidden="true"
                        className="w-6 shrink-0 font-display text-lg tabular-nums text-sage"
                      >
                        {i + 1}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-medium text-ink">{p.step}</span>
                        <span className="mt-1 block text-[15px] leading-relaxed text-sec">
                          {p.detail}
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
              )}
              {cs.highlights.length > 0 && (
                <ol className="border-t border-line" role="list" aria-label="What went into it">
                  {cs.highlights.map((h) => (
                    <li
                      key={h}
                      className="border-b border-line py-4 text-[15px] leading-relaxed text-ink"
                    >
                      {h}
                    </li>
                  ))}
                </ol>
              )}
              <ul
                className="mt-5 flex flex-wrap gap-1.5"
                role="list"
                aria-label={`${cs.title} tech stack`}
              >
                {cs.techStack.map((tech) => (
                  <li
                    key={tech}
                    className="rounded bg-card px-2 py-0.5 text-xs text-sec ring-1 ring-line"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </LandingSection>
  )
}
