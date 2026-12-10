// Button styling utilities — separated from Button.tsx to satisfy
// react-refresh/only-export-components (no mixed component+constant exports)

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'
export type ButtonSize = 'sm' | 'md' | 'lg'

export const buttonVariantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'border border-line bg-card text-ink hover:bg-hover',
  danger: 'bg-bad text-on-accent hover:bg-bad/90',
  ghost: 'bg-transparent text-sec hover:bg-hover hover:text-ink',
}

export const buttonSizeClasses: Record<ButtonSize, string> = {
  sm: 'h-8 px-2.5 text-[13px]',
  md: 'h-9 px-3.5 text-sm',
  lg: 'h-11 px-5 text-base',
}

export const buttonBaseClasses =
  'inline-flex items-center justify-center gap-1.5 rounded font-medium transition-colors active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50'
