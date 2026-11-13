import { ChevronRight } from 'lucide-react'
import { Fragment } from 'react'
import { cn } from '@/lib/cn'

export interface BreadcrumbItem {
  label: string
  href?: string
}

export interface BreadcrumbProps extends React.HTMLAttributes<HTMLElement> {
  items: BreadcrumbItem[]
}

export function Breadcrumb({ items, className, ...props }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center gap-1', className)} {...props}>
      {items.map((item, index) => {
        const last = index === items.length - 1
        return (
          <Fragment key={`${item.label}-${index}`}>
            {item.href && !last ? (
              <a href={item.href} className="text-label-sm text-ink-muted hover:text-ink">
                {item.label}
              </a>
            ) : (
              <span
                aria-current={last ? 'page' : undefined}
                className={cn('text-label-sm', last ? 'font-semibold text-ink' : 'text-ink-muted')}
              >
                {item.label}
              </span>
            )}
            {last ? null : <ChevronRight aria-hidden className="size-3.5 text-border" />}
          </Fragment>
        )
      })}
    </nav>
  )
}
