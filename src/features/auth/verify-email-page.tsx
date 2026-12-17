
import { CheckCircle2, MailWarning } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert, Button, IconBox, Spinner } from '@/components/ui'
import { AuthLayout } from './auth-layout'
import { supabase } from '@/lib/supabase'

export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const email = params.get('email') ?? ''

  const [isLoading, setIsLoading] = useState(true)
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [resendSuccess, setResendSuccess] = useState(false)

  useEffect(() => {
    let active = true

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      setIsConfirmed(Boolean(session?.user.email_confirmed_at))
      setIsLoading(false)
    })

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      setIsConfirmed(Boolean(data.session?.user.email_confirmed_at) && !error)
      setIsLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const resendLink = async () => {
    if (!email) {
      setFeedback('We need your email address to resend the confirmation link.')
      return
    }

    setIsResending(true)
    setFeedback(null)
    setResendSuccess(false)

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/verify-email?email=${encodeURIComponent(email)}`,
      },
    })

    setIsResending(false)

    if (error) {
      setFeedback(error.message)
      return
    }

    setResendSuccess(true)
  }

  if (isLoading) {
    return (
      <AuthLayout title="Checking your email confirmation">
        <div className="flex items-center gap-3 text-ink-muted">
          <Spinner />
          <span className="text-ui-md">One moment</span>
        </div>
      </AuthLayout>
    )
  }

  if (isConfirmed) {
    return (
      <AuthLayout title="Email confirmed" description="Your email address has been confirmed.">
        <IconBox tone="subtle">
          <CheckCircle2 aria-hidden strokeWidth={1.5} className="text-success" />
        </IconBox>
        <Button asChild fullWidth className="mt-5">
          <Link to="/dashboard">Go to your dashboard</Link>
        </Button>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Confirm your email"
      description={
        email
          ? `We sent a confirmation link to ${email}.`
          : 'Check the inbox of the email address you used to sign up.'
      }
    >
      <IconBox tone="subtle">
        <MailWarning aria-hidden strokeWidth={1.5} />
      </IconBox>
      <p className="pt-4 text-ui-md text-ink-muted">
        Confirm your email address before enrolling. Check your spam folder if the message is missing.
      </p>

      {feedback ? (
        <div className="pt-4">
          <Alert variant="danger">{feedback}</Alert>
        </div>
      ) : null}

      {resendSuccess ? (
        <div className="pt-4">
          <Alert variant="success">A new confirmation link has been sent.</Alert>
        </div>
      ) : null}

      <Button
        variant="secondary"
        fullWidth
        className="mt-5"
        isLoading={isResending}
        onClick={() => void resendLink()}
      >
        Resend the link
      </Button>
    </AuthLayout>
  )
}
