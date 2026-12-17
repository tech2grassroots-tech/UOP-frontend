import { zodResolver } from '@hookform/resolvers/zod'
import { GraduationCap } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Field,
  Input,
  PasswordInput,
  Separator,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui'
import { formatCurrency } from '@/lib/format'
import type { Money } from '@/api/types'

const signUpSchema = z.object({
  fullName: z.string().min(2, 'Enter your full name.'),
  email: z.email('Enter a valid email address.'),
  password: z.string().min(8, 'Use at least 8 characters.'),
})

const logInSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(8, 'Use at least 8 characters.'),
})

type SignUpValues = z.infer<typeof signUpSchema>
type LogInValues = z.infer<typeof logInSchema>

export interface AuthModalContext {
  /** Shown in the footer, e.g. the course the learner is enrolling in. */
  courseTitle: string
  price: Money
  originalPrice?: Money
}

export interface AuthModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Which tab opens first. */
  defaultTab?: 'signup' | 'login'
  context?: AuthModalContext
  onSignUp?: (values: SignUpValues) => Promise<void> | void
  onLogIn?: (values: LogInValues) => Promise<void> | void
  onGoogle?: () => Promise<void> | void
feedback?: string | null
  onForgotPassword?: () => void
}

function GoogleMark() {
  return (
    <svg aria-hidden viewBox="0 0 18 18" className="size-[18px]">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.94v2.33A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.94a9 9 0 0 0 0 8.1l3.03-2.33Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.9 11.43 0 9 0A9 9 0 0 0 .94 4.95l3.03 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
      />
    </svg>
  )
}

/**
 * Sign up and log in, as one modal with two tabs. This is how auth is drawn in
 * the design file, so there are no standalone /login and /signup routes.
 */
export function AuthModal({
  open,
  onOpenChange,
  defaultTab = 'signup',
  context,
  onSignUp,
  onLogIn,
  onGoogle,
  feedback,
  onForgotPassword,
}: AuthModalProps) {
  const navigate = useNavigate()
  const [tab, setTab] = useState(defaultTab)

  const signUpForm = useForm<SignUpValues>({ resolver: zodResolver(signUpSchema) })
  const logInForm = useForm<LogInValues>({ resolver: zodResolver(logInSchema) })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[440px] p-6">
        <div className="flex items-center gap-2">
          <GraduationCap aria-hidden className="size-5 text-brand" />
          <DialogTitle className="text-heading-md font-bold">UOP Portal</DialogTitle>
        </div>
        <DialogDescription className="sr-only">
          Create an account or log in to continue.
        </DialogDescription>

        <Tabs value={tab} onValueChange={(value) => setTab(value as typeof tab)} className="pt-4">
          <TabsList>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
            <TabsTrigger value="login">Log In</TabsTrigger>
          </TabsList>

          <TabsContent value="signup">
            <form
              className="flex flex-col gap-4"
              onSubmit={signUpForm.handleSubmit(async (values) => {
                await onSignUp?.(values)
              })}
            >
              <Field label="Full name" error={signUpForm.formState.errors.fullName?.message}>
                {(props) => (
                  <Input
                    autoComplete="name"
                    placeholder="Your full name"
                    {...signUpForm.register('fullName')}
                    {...props}
                  />
                )}
              </Field>

              <Field label="Email address" error={signUpForm.formState.errors.email?.message}>
                {(props) => (
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    {...signUpForm.register('email')}
                    {...props}
                  />
                )}
              </Field>

              <Field label="Password" error={signUpForm.formState.errors.password?.message}>
                {(props) => (
                  <PasswordInput
                    autoComplete="new-password"
                    placeholder="Min. 8 characters"
                    {...signUpForm.register('password')}
                    {...props}
                  />
                )}
              </Field>

              <Button type="submit" fullWidth isLoading={signUpForm.formState.isSubmitting}>
                Create Account &amp; Continue
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="login">
            <form
              className="flex flex-col gap-4"
              onSubmit={logInForm.handleSubmit(async (values) => {
                await onLogIn?.(values)
              })}
            >
              <Field label="Email address" error={logInForm.formState.errors.email?.message}>
                {(props) => (
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    {...logInForm.register('email')}
                    {...props}
                  />
                )}
              </Field>

              <Field label="Password" error={logInForm.formState.errors.password?.message}>
                {(props) => (
                  <PasswordInput
                    autoComplete="current-password"
                    placeholder="Min. 8 characters"
                    {...logInForm.register('password')}
                    {...props}
                  />
                )}
              </Field>

              <div className="-mt-1 flex justify-end">
                <Button
                  variant="link"
                  type="button"
                  onClick={onForgotPassword ?? (() => navigate('/forgot-password'))}
                >
                  Forgot password?
                </Button>
              </div>

              <Button type="submit" fullWidth isLoading={logInForm.formState.isSubmitting}>
                Log In &amp; Continue
              </Button>
            </form>
          </TabsContent>
        </Tabs>

                {feedback ? (
          <p role="alert" className="pt-3 text-ui-sm text-danger">
            {feedback}
          </p>
        ) : null}

        <div className="flex items-center gap-3 pt-5">
          <Separator className="flex-1" />
          <span className="text-label-sm text-ink-muted">or</span>
          <Separator className="flex-1" />
        </div>

                <Button
          variant="secondary"
          fullWidth
          className="mt-4 text-ink"
          onClick={() => void onGoogle?.()}
        >
          <GoogleMark />
          Continue with Google
        </Button>

        {context ? (
          <p className="mt-5 border-t border-border pt-4 text-center text-label-sm text-ink-muted">
            Continuing to enroll in{' '}
            <span className="font-semibold text-ink">{context.courseTitle}</span>
            {' · '}
            <span className="font-semibold text-ink">
              {formatCurrency(context.price.amount, context.price.currency)}
            </span>
            {context.originalPrice ? (
              <span className="line-through">
                {' '}
                {formatCurrency(context.originalPrice.amount, context.originalPrice.currency)}
              </span>
            ) : null}
          </p>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
