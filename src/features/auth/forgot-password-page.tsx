import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import { Alert, Button, Field, IconBox, Input } from '@/components/ui'
import { AuthLayout } from './auth-layout'
import { useRequestPasswordReset } from '@/api/queries'
import { isApiError } from '@/lib/http'

const schema = z.object({ email: z.email('Enter a valid email address.') })
type Values = z.infer<typeof schema>

export function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) })
  const request = useRequestPasswordReset()

  if (request.isSuccess) {
    return (
      <AuthLayout
        title="Check your inbox"
        description={request.data.message}
        footer={
          <>
            Nothing arrived?{' '}
            <Button variant="link" onClick={() => request.mutate(getValues('email'))}>
              Send it again
            </Button>
          </>
        }
      >
        <IconBox tone="subtle">
          <MailCheck aria-hidden strokeWidth={1.5} />
        </IconBox>
        <p className="pt-4 text-ui-md text-ink-muted">
          The link is valid for one hour. If you do not see it, check your spam folder.
        </p>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter the email you signed up with and we will send you a link."
      footer={
        <>
          Remembered it? <Link to="/" className="font-semibold text-brand-secondary">Back to sign in</Link>
        </>
      }
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((values) => request.mutate(values.email))}
      >
        {request.isError ? (
          <Alert variant="danger">
            {isApiError(request.error) ? request.error.message : 'Something went wrong.'}
          </Alert>
        ) : null}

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

        <Button type="submit" fullWidth isLoading={request.isPending}>
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  )
}
