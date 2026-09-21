import { GraduationCap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui'

/**
 * Centred card used by the standalone auth pages. Sign up and log in live in
 * `AuthModal` because that is how the design draws them; these pages exist for
 * the flows that arrive by email link and have no design.
 */
export function AuthLayout({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description?: React.ReactNode
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-surface-subtle px-6 py-12">
      <Link to="/" className="flex items-center gap-2">
        <GraduationCap aria-hidden className="size-5 text-brand" />
        <span className="text-heading-md font-bold text-ink">UOP Portal</span>
      </Link>

      <Card className="mt-6 w-full max-w-[420px] p-6">
        <h1 className="text-heading-lg font-semibold text-ink">{title}</h1>
        {description ? <p className="pt-2 text-ui-md text-ink-muted">{description}</p> : null}
        <div className="pt-5">{children}</div>
      </Card>

      {footer ? <div className="pt-5 text-ui-md text-ink-muted">{footer}</div> : null}
    </div>
  )
}
