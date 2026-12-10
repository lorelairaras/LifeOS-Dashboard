import { toneClasses, type Tone } from '@/components/tones'

interface BadgeProps {
  label: string
  variant?: Tone
  className?: string
}

/** Notion-style tag. */
export default function Badge({ label, variant = 'default', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded px-1.5 py-px text-xs font-medium ${toneClasses[variant]} ${className}`}
    >
      {label}
    </span>
  )
}
