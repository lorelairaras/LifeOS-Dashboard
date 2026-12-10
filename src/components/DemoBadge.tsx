import { FlaskConical } from 'lucide-react'

export default function DemoBadge() {
  return (
    <span
      className="inline-flex items-center gap-1 rounded bg-mist px-1.5 py-px text-[11px] font-medium text-accent"
      title="Supabase is not configured — showing example data. Connect Supabase to use your own data."
      aria-label="Demo data mode active"
    >
      <FlaskConical size={9} aria-hidden="true" />
      Demo
    </span>
  )
}
