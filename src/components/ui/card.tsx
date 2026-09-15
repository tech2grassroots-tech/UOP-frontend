import { cn } from '@/lib/cn'

/** Card - Design System §6. r=12, 1px border, subtle elevation. */
export function Card({
  className,
  tone = 'default',
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { tone?: 'default' | 'dark' }) {
  return (
    <div
      className={cn(
        'rounded-md shadow-card',
        tone === 'dark' ? 'bg-ink text-white' : 'border border-border bg-surface',
        className,
      )}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1 p-6 pb-4', className)} {...props} />
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-heading-md font-semibold', className)} {...props} />
}

export function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-body-md text-ink-muted', className)} {...props} />
}

export function CardBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-6 pt-0', className)} {...props} />
}

export function CardFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('flex items-center gap-3 border-t border-border p-6', className)} {...props} />
  )
}
