import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router-dom'
import { z } from 'zod'
import { Alert, Button, Field, PasswordInput } from '@/components/ui'
import { AuthLayout } from './auth-layout'
import { useResetPassword } from '@/api/queries'
import { isApiError } from '@/lib/http'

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
  const [params] = useSearchParams()
  const token = params.get('token') ?? ''
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema) })
  const reset = useResetPassword()

  if (!token) {
    return (
      <AuthLayout title="This link is not valid">
        <Alert variant="danger" title="Missing reset token">
          Open the link from your email again, or request a new one.
        </Alert>
        <Button asChild fullWidth className="mt-5">
          <Link to="/forgot-password">Request a new link</Link>
        </Button>
      </AuthLayout>
    )
  }

  if (reset.isSuccess) {
    return (
      <AuthLayout title="Password changed" description={reset.data.message}>
        <Button asChild fullWidth>
          <Link to="/">Continue to sign in</Link>
        </Button>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Choose a new password" description="Make it at least 8 characters.">
      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((values) => reset.mutate({ token, password: values.password }))}
      >
        {reset.isError ? (
          <Alert variant="danger">
            {isApiError(reset.error) ? reset.error.message : 'Something went wrong.'}
          </Alert>
        ) : null}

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

        <Button type="submit" fullWidth isLoading={reset.isPending}>
          Change password
        </Button>
      </form>
    </AuthLayout>
  )
}
