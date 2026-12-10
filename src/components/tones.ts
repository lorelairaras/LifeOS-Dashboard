// Tag tones shared by Badge, tables and boards (tinted fill + AA-contrast text).
export type Tone = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple'

export const toneClasses: Record<Tone, string> = {
  default: 'bg-hover text-sec',
  success: 'bg-ok/10 text-ok',
  warning: 'bg-ochre/10 text-ochre',
  danger: 'bg-bad/10 text-bad',
  info: 'bg-dusk/10 text-dusk',
  purple: 'bg-rose/10 text-rose', // legacy name; the palette has no violet
}
