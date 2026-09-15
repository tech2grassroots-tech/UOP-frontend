import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Card } from './card'

export interface ContentCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  description?: React.ReactNode
  /** Footer action, separated by a rule - Design System §6 "Content Card". */
  action?: { label: string; onClick?: () => void; href?: string }
  media?: React.ReactNode
}

/** Content card - Design System §6. */
export function ContentCard({
  title,
  description,
  action,
  media,
  className,
  children,
  ...props
}: ContentCardProps) {
  return (
    <Card className={cn('flex flex-col overflow-hidden', className)} {...props}>
      {media}
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-heading-md font-semibold text-ink">{title}</h3>
        {description ? (
          <p className="mt-2 text-body-md text-ink-muted">{description}</p>
        ) : null}
        {children}
        {action ? (
          <div className="mt-3 border-t border-border pt-3">
            {action.href ? (
              <a
                href={action.href}
                className="inline-flex items-center gap-1 text-label-sm font-semibold text-brand-secondary hover:underline"
              >
                {action.label}
                <ArrowRight aria-hidden className="size-3.5" />
              </a>
            ) : (
              <button
                type="button"
                onClick={action.onClick}
                className="inline-flex items-center gap-1 text-label-sm font-semibold text-brand-secondary hover:underline"
              >
                {action.label}
                <ArrowRight aria-hidden className="size-3.5" />
              </button>
            )}
          </div>
        ) : null}
      </div>
    </Card>
  )
}
