import { AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/cn'
import { isApiError } from '@/lib/http'
import { Button } from './button'
import { IconBox } from './icon-box'

export interface ErrorStateProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string
  /** Accepts the raw error from a query - the message is extracted safely. */
  error?: unknown
  description?: React.ReactNode
  onRetry?: () => void
}

function messageFrom(error: unknown): string | undefined {
  if (!error) return undefined
  if (isApiError(error)) return error.message
  if (error instanceof Error) return error.message
  return undefined
}

/** Shown when a request failed. Always offers a way to try again. */
export function ErrorState({
  title = 'Something went wrong',
  error,
  description,
  onRetry,
  className,
  ...props
}: ErrorStateProps) {
  const detail = description ?? messageFrom(error) ?? 'Please try again in a moment.'

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-md border border-border bg-surface px-6 py-8 text-center',
        className,
      )}
      {...props}
    >
      <IconBox tone="danger">
        <AlertTriangle aria-hidden strokeWidth={1.5} />
      </IconBox>
      <div className="flex flex-col gap-1">
        <p className="text-heading-md font-semibold text-ink">{title}</p>
        <p className="max-w-sm text-body-md text-ink-muted">{detail}</p>
      </div>
      {onRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  )
}
