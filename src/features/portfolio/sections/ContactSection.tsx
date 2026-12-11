import { Mail, Github, Linkedin, Globe } from 'lucide-react'
import { PORTFOLIO_URL } from '@/lib/siteLinks'
import LandingSection from './LandingSection'

const contactLinks = [
  {
    icon: Globe,
    label: 'Portfolio',
    value: 'lorelairaras.github.io/Professional-Portfolio',
    href: PORTFOLIO_URL,
    external: true,
  },
  {
    icon: Mail,
    label: 'Email',
    value: 'lorelairaras@gmail.com',
    href: 'mailto:lorelairaras@gmail.com',
    external: false,
  },
  {
    icon: Github,
    label: 'GitHub',
    value: 'github.com/lorelairaras',
    href: 'https://github.com/lorelairaras',
    external: true,
  },
  {
    icon: Linkedin,
    label: 'LinkedIn',
    value: 'linkedin.com/in/lorelai-raras',
    href: 'https://linkedin.com/in/lorelai-raras',
    external: true,
  },
]

export default function ContactSection() {
  return (
    <LandingSection
      id="contact"
      tone="sidebar"
      title="Want something like this built?"
      lede="Open to freelance work and collaboration. Send a line about what you need and what it should do."
    >
      <p className="-mt-4 mb-8 max-w-xl text-[15px] leading-relaxed text-sec">
        The services I offer, with examples, are on my{' '}
        <a
          href={PORTFOLIO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sage underline decoration-sage/40 underline-offset-4 hover:decoration-sage"
        >
          professional portfolio
        </a>
        .
      </p>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="list">
        {contactLinks.map((link) => (
          <li key={link.label} className="min-w-0">
            <a
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noopener noreferrer' : undefined}
              className="flex items-center gap-3 rounded-panel border border-line bg-card px-4 py-4 transition-[border-color,transform] hover:-translate-y-0.5 hover:border-sage/50 motion-off:hover:translate-y-0"
            >
              <link.icon
                size={18}
                strokeWidth={1.75}
                className="shrink-0 text-sage"
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium text-ink">{link.label}</span>
                <span className="block truncate text-sm text-sec">{link.value}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </LandingSection>
  )
}
