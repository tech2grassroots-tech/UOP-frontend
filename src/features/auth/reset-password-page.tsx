
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Alert, Button, Field, PasswordInput, Spinner } from '@/components/ui'
import { AuthLayout } from './auth-layout'
import { supabase } from '@/lib/supabase'

const schema = z
  .object({
    password: z.string().min(8, 'Use at least 8 characters.'),
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, {
    path: ['confirm'],
    message: 'Both passwords must match.',
  })

type Values = z.infer<typeof schema>

export function ResetPasswordPage() {
  const [isReady, setIsReady] = useState(false)
  const [hasSession, setHasSession] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) })

  useEffect(() => {
    let active = true

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      setHasSession(Boolean(session))
      setIsReady(true)
    })

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return
      setHasSession(Boolean(data.session) && !error)
      setIsReady(true)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const changePassword = async (values: Values) => {
    setIsSaving(true)
    setFeedback(null)

    const { error } = await supabase.auth.updateUser({
      password: values.password,
    })

    setIsSaving(false)

    if (error) {
      setFeedback(error.message)
      return
    }

    setIsSuccess(true)
  }

  if (!isReady) {
    return (
      <AuthLayout title="Checking your reset link">
        <div className="flex items-center gap-3 text-ink-muted">
          <Spinner />
          <span className="text-ui-md">One moment</span>
        </div>
      </AuthLayout>
    )
  }

  if (!hasSession) {
    return (
      <AuthLayout title="This link is not valid">
        <Alert variant="danger" title="Reset session not found">
          Open the password reset link from your email again, or request a new one.
        </Alert>
        <Button asChild fullWidth className="mt-5">
          <Link to="/forgot-password">Request a new link</Link>
        </Button>
      </AuthLayout>
    )
  }

  if (isSuccess) {
    return (
      <AuthLayout
        title="Password changed"
        description="Your password has been updated successfully."
      >
        <Button asChild fullWidth>
          <Link to="/dashboard">Continue to your dashboard</Link>
        </Button>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Choose a new password" description="Make it at least 8 characters.">
      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((values) => void changePassword(values))}
      >
        {feedback ? <Alert variant="danger">{feedback}</Alert> : null}

        <Field label="New password" error={errors.password?.message}>
          {(props) => (
            <PasswordInput
              autoComplete="new-password"
              placeholder="Min. 8 characters"
              {...register('password')}
              {...props}
            />
          )}
        </Field>

        <Field label="Confirm new password" error={errors.confirm?.message}>
          {(props) => (
            <PasswordInput
              autoComplete="new-password"
              placeholder="Repeat it"
              {...register('confirm')}
              {...props}
            />
          )}
        </Field>

        <Button type="submit" fullWidth isLoading={isSaving}>
          Change password
        </Button>
      </form>
    </AuthLayout>
  )
}
