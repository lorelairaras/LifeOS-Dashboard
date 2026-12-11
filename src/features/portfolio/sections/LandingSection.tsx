import type { ReactNode } from 'react'

interface LandingSectionProps {
  id: string
  title: string
  lede?: ReactNode
  /** 'sidebar' gives the section the app's sidebar tint, to separate neighbours without boxes. */
  tone?: 'paper' | 'sidebar'
  children: ReactNode
}

/** Shared shell for landing sections: one heading, an optional lede, equal side edges. */
export default function LandingSection({
  id,
  title,
  lede,
  tone = 'paper',
  children,
}: LandingSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`scroll-mt-14 border-t border-line py-16 sm:py-20 ${tone === 'sidebar' ? 'bg-sidebar' : 'bg-paper'}`}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <h2
          id={`${id}-heading`}
          className="max-w-2xl font-display text-[2rem] font-medium leading-[1.1] tracking-[-0.01em] text-ink sm:text-[2.6rem]"
        >
          {title}
        </h2>
        {lede && (
          <p className="mt-4 max-w-xl text-base leading-relaxed text-sec sm:text-[17px]">{lede}</p>
        )}
        <div className="mt-10 sm:mt-12">{children}</div>
      </div>
    </section>
  )
}
