import { useProfile } from '@/api/queries'
import type { Role } from '@/api/types'

/**
 * The signed-in user's roles, from `GET /me`. Use this to decide what to show,
 * never to protect data: the API checks roles on every request.
 */
export function useRoles() {
  const profile = useProfile()
  const roles: Role[] = profile.data?.roles ?? []
  return {
    roles,
    hasRole: (role: Role) => roles.includes(role),
    isLoading: profile.isLoading,
    isError: profile.isError,
    error: profile.error,
    refetch: profile.refetch,
  }
}
