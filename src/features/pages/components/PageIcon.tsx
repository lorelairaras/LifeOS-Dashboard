import { pageIconFor } from '../pageIcons'

interface PageIconProps {
  /** Stored icon name (or an old emoji value); null shows the plain page icon. */
  icon: string | null | undefined
  size?: number
  className?: string
}

/** Draws a page's icon. Decorative: the page title next to it carries the meaning. */
export default function PageIcon({ icon, size = 16, className = '' }: PageIconProps) {
  const { Icon } = pageIconFor(icon)
  return (
    <Icon
      size={size}
      strokeWidth={1.75}
      aria-hidden="true"
      className={`inline shrink-0 ${icon ? 'text-sage' : 'text-muted'} ${className}`}
    />
  )
}
