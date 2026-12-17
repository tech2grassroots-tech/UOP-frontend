
import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { Alert, Button, Field, IconBox, Input } from '@/components/ui'
import { AuthLayout } from './auth-layout'
import { supabase } from '@/lib/supabase'

const schema = z.object({
  email: z.email('Enter a valid email address.'),
})

type Values = z.infer<typeof schema>

export function ForgotPasswordPage() {
  const [isSent, setIsSent] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  const sendResetLink = async (email: string) => {
    setIsSending(true)
    setFeedback(null)

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })

    setIsSending(false)

    if (error) {
      setFeedback(error.message)
      return
    }

    setIsSent(true)
  }

  if (isSent) {
    return (
      <AuthLayout
        title="Check your inbox"
        description={`If an account exists for ${getValues('email')}, a password reset link has been sent.`}
        footer={
          <>
            Nothing arrived?{' '}
            <Button
              variant="link"
              onClick={() => void sendResetLink(getValues('email'))}
              isLoading={isSending}
            >
              Send it again
            </Button>
          </>
        }
      >
        <IconBox tone="subtle">
          <MailCheck aria-hidden strokeWidth={1.5} />
        </IconBox>
        <p className="pt-4 text-ui-md text-ink-muted">
          Check your inbox and spam folder for the reset link.
        </p>
        {feedback ? (
          <Alert variant="danger" className="mt-4">{feedback}</Alert>
        ) : null}
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter the email you signed up with and we will send you a link."
      footer={
        <>
          Remembered it?{' '}
          <Link to="/" className="font-semibold text-brand-secondary">
            Back to sign in
          </Link>
        </>
      }
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((values) => void sendResetLink(values.email))}
      >
        {feedback ? <Alert variant="danger">{feedback}</Alert> : null}

        <Field label="Email address" error={errors.email?.message}>
          {(props) => (
            <Input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register('email')}
              {...props}
            />
          )}
        </Field>

        <Button type="submit" fullWidth isLoading={isSending}>
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  )
}
