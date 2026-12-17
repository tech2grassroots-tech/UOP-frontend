import type { QueryClient } from '@tanstack/react-query'
import { supabase } from './supabase'

/**
 * Keeps cached API data scoped to one learner. Clears the cache whenever the
 * session ends or a different account signs in, including when that happens
 * in another tab or because the refresh token expired.
 */
export function clearQueryCacheOnUserChange(client: QueryClient) {
  let currentUserId: string | null | undefined

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    const nextUserId = session?.user.id ?? null

    if (event === 'SIGNED_OUT' || (currentUserId !== undefined && nextUserId !== currentUserId)) {
      client.clear()
    }

    currentUserId = nextUserId
  })

  return () => subscription.unsubscribe()
}
