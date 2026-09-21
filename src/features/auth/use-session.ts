import { useCallback, useEffect, useState } from 'react'
import { tokenStorage } from '@/lib/http'

const EVENT = 'uop:session-changed'

function read(): boolean {
  try {
    return Boolean(tokenStorage.get())
  } catch {
    return false
  }
}

/**
 * Minimal session state until the real auth endpoints land: it only tracks
 * whether an access token is present. Screens should branch on
 * `isSignedIn`, never read localStorage directly.
 */
export function useSession() {
  const [isSignedIn, setIsSignedIn] = useState(read)

  useEffect(() => {
    const sync = () => setIsSignedIn(read())
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const signIn = useCallback((token: string) => {
    tokenStorage.set(token)
    window.dispatchEvent(new Event(EVENT))
  }, [])

  const signOut = useCallback(() => {
    tokenStorage.clear()
    window.dispatchEvent(new Event(EVENT))
  }, [])

  return { isSignedIn, signIn, signOut }
}
