import HeroSection from '@/features/portfolio/sections/HeroSection'
import WhatItDoesSection from '@/features/portfolio/sections/WhatItDoesSection'
import HowItHelpsSection from '@/features/portfolio/sections/HowItHelpsSection'
import ServicesSection from '@/features/portfolio/sections/ServicesSection'
import CaseStudiesSection from '@/features/portfolio/sections/CaseStudiesSection'
import AboutSection from '@/features/portfolio/sections/AboutSection'
import ContactSection from '@/features/portfolio/sections/ContactSection'

export default function PortfolioPage() {
  return (
    <>
      {/* Product-led landing: what LifeOS is, what it does, how it helps,
          services, flagship case study, why it exists, contact. */}
      <HeroSection />
      <WhatItDoesSection />
      <HowItHelpsSection />
      <ServicesSection />
      <CaseStudiesSection />
      <AboutSection />
      <ContactSection />

      <footer className="border-t border-line bg-paper py-10">
        <p className="mx-auto max-w-6xl px-5 text-sm text-muted sm:px-8">
          LifeOS is open source, built with React, TypeScript and Tailwind.{' '}
          <a
            href="https://github.com/lorelairaras/LifeOS-Dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sage underline decoration-sage/40 underline-offset-4 hover:decoration-sage"
          >
            Read the source on GitHub
          </a>
        </p>
      </footer>
    </>
  )
}
