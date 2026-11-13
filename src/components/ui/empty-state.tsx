import { Inbox } from 'lucide-react'
import { cn } from '@/lib/cn'
import { IconBox } from './icon-box'

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  description?: React.ReactNode
  icon?: React.ReactNode
  /** Primary way out of the empty state, e.g. "Browse courses". */
  action?: React.ReactNode
}

/** Shown when a successful request returned nothing. */
export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-md border border-dashed border-border bg-surface px-6 py-8 text-center',
        className,
      )}
      {...props}
    >
      <IconBox tone="subtle">{icon ?? <Inbox aria-hidden strokeWidth={1.5} />}</IconBox>
      <div className="flex flex-col gap-1">
        <p className="text-heading-md font-semibold text-ink">{title}</p>
        {description ? (
          <p className="max-w-sm text-body-md text-ink-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  )
}
