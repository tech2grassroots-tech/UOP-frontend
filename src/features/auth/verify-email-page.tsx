import { CheckCircle2, MailWarning } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert, Button, IconBox, Spinner } from '@/components/ui'
import { AuthLayout } from './auth-layout'
import { useResendVerification, useVerifyEmail } from '@/api/queries'
import { isApiError } from '@/lib/http'

/**
 * Landing page for the link in the verification email. With no token it shows
 * the "check your inbox" state instead, which is where a new sign-up lands.
 */
export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const email = params.get('email') ?? ''
  const verify = useVerifyEmail()
  const resend = useResendVerification()

  useEffect(() => {
    if (token) verify.mutate(token)
    // Runs once for the token that arrived in the URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  if (!token) {
    return (
      <AuthLayout
        title="Confirm your email"
        description={
          email
            ? `We sent a confirmation link to ${email}.`
            : 'We sent a confirmation link to the address you signed up with.'
        }
      >
        <IconBox tone="subtle">
          <MailWarning aria-hidden strokeWidth={1.5} />
        </IconBox>
        <p className="pt-4 text-ui-md text-ink-muted">
          You need to confirm your email before you can enroll. The link expires in 24 hours.
        </p>
        {resend.isSuccess ? (
          <div className="pt-4">
            <Alert variant="success">{resend.data.message}</Alert>
          </div>
        ) : null}
        <Button
          variant="secondary"
          fullWidth
          className="mt-5"
          isLoading={resend.isPending}
          onClick={() => resend.mutate(email)}
        >
          Resend the link
        </Button>
      </AuthLayout>
    )
  }

  if (verify.isPending) {
    return (
      <AuthLayout title="Confirming your email">
        <div className="flex items-center gap-3 text-ink-muted">
          <Spinner />
          <span className="text-ui-md">One moment</span>
        </div>
      </AuthLayout>
    )
  }

  if (verify.isError) {
    return (
      <AuthLayout title="That link did not work">
        <Alert variant="danger">
          {isApiError(verify.error) ? verify.error.message : 'The link is invalid or has expired.'}
        </Alert>
        <Button
          variant="secondary"
          fullWidth
          className="mt-5"
          isLoading={resend.isPending}
          onClick={() => resend.mutate(email)}
        >
          Send a new link
        </Button>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Email confirmed" description={verify.data?.message}>
      <IconBox tone="subtle">
        <CheckCircle2 aria-hidden strokeWidth={1.5} className="text-success" />
      </IconBox>
      <Button asChild fullWidth className="mt-5">
        <Link to="/dashboard">Go to your dashboard</Link>
      </Button>
    </AuthLayout>
  )
}
