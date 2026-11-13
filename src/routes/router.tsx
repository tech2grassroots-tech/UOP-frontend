import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Spinner } from '@/components/ui/spinner'

/**
 * Feature routes get added here as each area is built. Every route is lazy so
 * one heavy screen never slows the first paint of another.
 *
 * `/`  → marketing landing
 * `/ui` → shared component reference (kitchen sink)
 */
const KitchenSinkPage = lazy(() =>
  import('./kitchen-sink').then((module) => ({ default: module.KitchenSinkPage })),
)

const LandingPage = lazy(() =>
  import('@/features/landing/page').then((module) => ({ default: module.LandingPage })),
)

function RouteFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center text-ink-muted">
      <Spinner size="lg" />
    </div>
  )
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <Suspense fallback={<RouteFallback />}>
        <LandingPage />
      </Suspense>
    ),
  },
  {
    path: '/ui',
    element: (
      <Suspense fallback={<RouteFallback />}>
        <KitchenSinkPage />
      </Suspense>
    ),
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
