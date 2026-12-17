import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Button, Spinner } from '@/components/ui'
// Direct imports keep the lazily loaded auth pages out of the main bundle.
import { AuthLayout } from '@/features/auth/auth-layout'
import { SignInDialog } from '@/features/auth/sign-in-dialog'
import { useSession } from '@/hooks/use-session'

/**
 * Layout route for every learner screen. It waits for Supabase to restore the
 * stored session, then either renders the screen or asks the visitor to sign
 * in. Sign-in happens at the same URL, so the learner lands on the screen they
 * asked for, with no redirect to remember.
 *
 * This is for the experience only. The API enforces access on every request.
 */
export function RequireAuth() {
  const { isSignedIn, isLoading } = useSession()

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-ink-muted">
        <Spinner size="lg" label="Checking your session" />
      </div>
    )
  }

  return isSignedIn ? <Outlet /> : <SignInRequired />
}

function SignInRequired() {
  const location = useLocation()
  const [dialog, setDialog] = useState<{ open: boolean; tab: 'login' | 'signup' }>({
    open: true,
    tab: 'login',
  })
  const returnTo = `${location.pathname}${location.search}`

  return (
    <AuthLayout
      title="Sign in to continue"
      description="Log in or create a free account to open this page."
    >
      <div className="flex flex-col gap-3">
        <Button fullWidth onClick={() => setDialog({ open: true, tab: 'login' })}>
          Log in
        </Button>
        <Button
          fullWidth
          variant="secondary"
          onClick={() => setDialog({ open: true, tab: 'signup' })}
        >
          Create an account
        </Button>
      </div>

      <SignInDialog
        // Remount per tab so the modal opens on the tab the learner chose.
        key={dialog.tab}
        open={dialog.open}
        defaultTab={dialog.tab}
        onOpenChange={(open) => setDialog((current) => ({ ...current, open }))}
        returnTo={returnTo}
      />
    </AuthLayout>
  )
}
