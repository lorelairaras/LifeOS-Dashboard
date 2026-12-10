interface LogoMarkProps {
  /** Width and height in pixels. */
  size?: number
  className?: string
  /** Accessible name; leave empty when a visible "LifeOS" wordmark sits next to it. */
  title?: string
}

/**
 * The LifeOS mark: four workspace tiles, one of them grown into a leaf (a system for a life).
 * Theme colours come from the sage accent tokens, so it follows light and dark mode.
 * Keep in step with public/favicon.svg.
 */
export default function LogoMark({ size = 24, className = '', title }: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={`shrink-0 ${className}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <rect width="32" height="32" rx="8" className="fill-sage" />
      <g className="fill-on-accent">
        <rect x="7.5" y="7.5" width="7.5" height="7.5" rx="2" />
        <rect x="7.5" y="17" width="7.5" height="7.5" rx="2" />
        <rect x="17" y="17" width="7.5" height="7.5" rx="2" />
        {/* Leaf in the top-right tile, tip pointing up and out. */}
        <path d="M17 15C17 10.3 19.6 7.5 24.5 7.5C24.5 12.2 21.8 15 17 15Z" />
      </g>
      <path d="M18 14L22.6 9.4" className="stroke-sage" strokeWidth="1.1" strokeLinecap="round" fill="none" />
    </svg>
  )
}
