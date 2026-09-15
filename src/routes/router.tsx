import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Spinner } from '@/components/ui/spinner'

/**
 * Feature routes get added here as each area is built. Every route is lazy so
 * one heavy screen never slows the first paint of another.
 *
 * `/ui` is the shared component reference - keep it in the app so it can never
 * drift from the kit it documents.
 */
const KitchenSinkPage = lazy(() =>
  import('./kitchen-sink').then((module) => ({ default: module.KitchenSinkPage })),
)

function RouteFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center text-ink-muted">
      <Spinner size="lg" />
    </div>
  )
}

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/ui" replace /> },
  {
    path: '/ui',
    element: (
      <Suspense fallback={<RouteFallback />}>
        <KitchenSinkPage />
      </Suspense>
    ),
  },
  { path: '*', element: <Navigate to="/ui" replace /> },
])
