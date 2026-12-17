import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { AuthModal, type AuthModalContext } from './auth-modal'

export interface SignInDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultTab?: 'signup' | 'login'
  context?: AuthModalContext
  /** Path Google sign-in returns to, e.g. the page the learner was on. */
  returnTo: string
  /** Runs once a password log-in or sign-up produced a session. */
  onAuthenticated?: () => void
}

/**
 * `AuthModal` wired to Supabase Auth. Every place that lets a learner sign in
 * uses this, so sign-up, log-in and Google behave the same everywhere.
 */
export function SignInDialog({
  open,
  onOpenChange,
  defaultTab,
  context,
  returnTo,
  onAuthenticated,
}: SignInDialogProps) {
  const navigate = useNavigate()
  const [feedback, setFeedback] = useState<string | null>(null)

  const handleSignUp = async (values: { fullName: string; email: string; password: string }) => {
    setFeedback(null)

    const verifyPath = `/verify-email?email=${encodeURIComponent(values.email)}`
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { full_name: values.fullName },
        emailRedirectTo: `${window.location.origin}${verifyPath}`,
      },
    })

    if (error) {
      setFeedback(error.message)
      return
    }

    onOpenChange(false)

    // With email confirmation on, Supabase returns no session until the link is clicked.
    if (!data.session) {
      navigate(verifyPath)
      return
    }

    onAuthenticated?.()
  }

  const handleLogIn = async (values: { email: string; password: string }) => {
    setFeedback(null)

    const { error } = await supabase.auth.signInWithPassword(values)

    if (error) {
      setFeedback(error.message)
      return
    }

    onOpenChange(false)
    onAuthenticated?.()
  }

  const handleGoogle = async () => {
    setFeedback(null)

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}${returnTo}` },
    })

    if (error) {
      setFeedback(error.message)
    }
  }

  return (
    <AuthModal
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) setFeedback(null)
      }}
      defaultTab={defaultTab}
      context={context}
      onSignUp={handleSignUp}
      onLogIn={handleLogIn}
      onGoogle={handleGoogle}
      feedback={feedback}
    />
  )
}
