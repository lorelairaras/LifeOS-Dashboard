import { Github, Linkedin, Mail } from 'lucide-react'
import {
  buttonBaseClasses,
  buttonVariantClasses,
  buttonSizeClasses,
} from '@/components/button.utils'
import { valueProposition } from '@/features/portfolio/data/lifeosProduct'
import { WorkspaceMockup } from '@/features/portfolio/mockups/ProductMockups'
import TiltOnPointer from '@/components/TiltOnPointer'

const iconLink =
  'flex h-8 w-8 items-center justify-center rounded text-muted transition-colors hover:bg-hover hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-sage'

export default function HeroSection() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="scroll-mt-14 overflow-hidden bg-paper"
    >
      <div className="mx-auto max-w-6xl px-5 pb-16 pt-16 sm:px-8 sm:pb-24 sm:pt-24">
        <div className="max-w-3xl motion-on:animate-fade-in">
          <h1
            id="hero-heading"
            className="font-display text-[2.6rem] font-medium leading-[1.04] tracking-[-0.02em] text-ink sm:text-6xl lg:text-[4.4rem]"
          >
            LifeOS is one workspace for your notes, tasks and job search.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-sec">{valueProposition}</p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href={`${import.meta.env.BASE_URL}dashboard`}
              className={[
                buttonBaseClasses,
                buttonVariantClasses.primary,
                buttonSizeClasses.lg,
              ].join(' ')}
            >
              Enter the dashboard
            </a>
            <a
              href="#what"
              className={[
                buttonBaseClasses,
                buttonVariantClasses.ghost,
                buttonSizeClasses.lg,
                'border border-line',
              ].join(' ')}
            >
              See what it does
            </a>
          </div>
          <p className="mt-5 text-sm text-muted">
            Free and open source. No account needed: what you write stays in your browser.
          </p>
        </div>

        <div className="relative mt-14 sm:mt-20 motion-on:animate-fade-in">
          {/* A mist field behind the window gives the screenshot a ground without a gradient wash. */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-5 -bottom-8 top-10 rounded-panel bg-mist/60 sm:-inset-x-10"
          />
          <TiltOnPointer className="relative">
            <WorkspaceMockup />
          </TiltOnPointer>
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-sec">
          <span>Designed and built by Rory</span>
          <span className="flex items-center gap-1">
            <a
              href="https://github.com/lorelairaras"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
              className={iconLink}
            >
              <Github size={16} aria-hidden="true" />
            </a>
            <a
              href="https://linkedin.com/in/lorelai-raras"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
              className={iconLink}
            >
              <Linkedin size={16} aria-hidden="true" />
            </a>
            <a href="mailto:lorelairaras@gmail.com" aria-label="Send email" className={iconLink}>
              <Mail size={16} aria-hidden="true" />
            </a>
          </span>
        </div>
      </div>
    </section>
  )
}
