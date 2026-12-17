import { useCallback, useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { queryClient } from '@/lib/query-client'
import { supabase } from '@/lib/supabase'

/**
 * Current Supabase session, shared by every screen and layout that needs to
 * know whether someone is signed in. `isLoading` stays true until Supabase has
 * restored the stored session, so guards never redirect a signed-in learner.
 */
export function useSession() {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setIsLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  /**
   * Ends the session on this device and drops every cached response, so the
   * next person on a shared device never sees the previous learner's data.
   */
  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    queryClient.clear()

    if (error) {
      throw error
    }
  }, [])

  return {
    user,
    isSignedIn: Boolean(user),
    isLoading,
    signOut,
  }
}
