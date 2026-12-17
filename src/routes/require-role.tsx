import { ShieldAlert } from 'lucide-react'
import { Link, Outlet } from 'react-router-dom'
import type { Role } from '@/api/types'
import { Button, EmptyState, ErrorState, Spinner } from '@/components/ui'
import { useRoles } from '@/hooks/use-roles'

/**
 * Layout route for screens limited to one role. Nest it inside `RequireAuth`.
 * Like `RequireAuth`, it shapes the experience only: the API returns 403 to
 * anyone without the role, whatever the browser shows.
 */
export function RequireRole({ role }: { role: Exclude<Role, 'learner'> }) {
  const { hasRole, isLoading, isError, error, refetch } = useRoles()

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-ink-muted">
        <Spinner size="lg" label="Checking your access" />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-xl items-center px-6">
        <ErrorState
          className="w-full"
          title="We could not check your access"
          error={error}
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  if (!hasRole(role)) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-xl items-center px-6">
        <EmptyState
          className="w-full"
          title="You do not have access to this page"
          description="It is only available to accounts with the right role. If you think this is a mistake, contact the UOP team."
          icon={<ShieldAlert aria-hidden strokeWidth={1.5} />}
          action={
            <Button asChild variant="secondary" size="sm">
              <Link to="/dashboard">Go to your dashboard</Link>
            </Button>
          }
        />
      </div>
    )
  }

  return <Outlet />
}
