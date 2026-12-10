import Button from '@/components/Button'

interface PageHeaderProps {
  title: string
  description?: string
  /** Page icon shown above the title, Notion-style. */
  icon?: React.ElementType
  action?: {
    label: string
    onClick: () => void
    icon?: React.ReactNode
  }
}

export default function PageHeader({ title, description, icon: Icon, action }: PageHeaderProps) {
  return (
    <header className="mb-8">
      {Icon && (
        <span
          aria-hidden="true"
          className="mb-3 flex h-12 w-12 items-center justify-center rounded-panel bg-mist text-accent"
        >
          <Icon size={26} strokeWidth={1.5} />
        </span>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="page-title">{title}</h1>
          {description && <p className="mt-1.5 max-w-prose text-[15px] text-sec">{description}</p>}
        </div>
        {action && (
          <Button variant="primary" size="md" onClick={action.onClick} className="shrink-0">
            {action.icon}
            {action.label}
          </Button>
        )}
      </div>
    </header>
  )
}
