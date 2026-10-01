import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Spinner } from '@/components/ui/spinner'

/**
 * Every route is lazy-loaded so one heavy screen never slows
 * the first paint of another.
 *
 * `/`  → marketing landing page
 * `/ui` → shared component reference
 */

const lazyRoute = <T extends Record<string, React.ComponentType>>(
  loader: () => Promise<T>,
  name: keyof T,
) => lazy(() => loader().then((module) => ({ default: module[name] })))

const KitchenSinkPage = lazyRoute(() => import('./kitchen-sink'), 'KitchenSinkPage')

const LandingPage = lazy(() =>
  import('@/features/landing/page').then((module) => ({ default: module.LandingPage })),
)

const DashboardPage = lazyRoute(
  () => import('@/features/dashboard/dashboard-page'),
  'DashboardPage',
)

const CourseDetailsPage = lazyRoute(
  () => import('@/features/courses/course-details-page'),
  'CourseDetailsPage',
)

const LessonPlayerPage = lazyRoute(
  () => import('@/features/learning/lesson-player-page'),
  'LessonPlayerPage',
)

const EnrollPage = lazyRoute(
  () => import('@/features/enrollment/enroll-page'),
  'EnrollPage',
)

const AssessmentPage = lazyRoute(
  () => import('@/features/assessment/assessment-page'),
  'AssessmentPage',
)

const CertificatesPage = lazyRoute(
  () => import('@/features/certificates/certificates-page'),
  'CertificatesPage',
)

const CertificateDetailsPage = lazyRoute(
  () => import('@/features/certificates/certificate-details-page'),
  'CertificateDetailsPage',
)

const VerifyCertificatePage = lazyRoute(
  () => import('@/features/certificates/verify-certificate-page'),
  'VerifyCertificatePage',
)

const ForgotPasswordPage = lazyRoute(
  () => import('@/features/auth/forgot-password-page'),
  'ForgotPasswordPage',
)

const ResetPasswordPage = lazyRoute(
  () => import('@/features/auth/reset-password-page'),
  'ResetPasswordPage',
)

const VerifyEmailPage = lazyRoute(
  () => import('@/features/auth/verify-email-page'),
  'VerifyEmailPage',
)

function RouteFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center text-ink-muted">
      <Spinner size="lg" />
    </div>
  )
}

const page = (element: React.ReactNode) => (
  <Suspense fallback={<RouteFallback />}>{element}</Suspense>
)

export const router = createBrowserRouter([
  // Public landing page
  { path: '/', element: page(<LandingPage />) },

  // Learner routes
  { path: '/dashboard', element: page(<DashboardPage />) },
  { path: '/courses/:slug', element: page(<CourseDetailsPage />) },
  { path: '/courses/:slug/enroll', element: page(<EnrollPage />) },
  { path: '/courses/:slug/learn', element: page(<LessonPlayerPage />) },
  { path: '/courses/:slug/learn/:lessonId', element: page(<LessonPlayerPage />) },
  { path: '/courses/:slug/assessment', element: page(<AssessmentPage />) },

  // Certificates
  { path: '/certificates', element: page(<CertificatesPage />) },
  { path: '/certificates/:id', element: page(<CertificateDetailsPage />) },
  { path: '/verify', element: page(<VerifyCertificatePage />) },
  { path: '/verify/:code', element: page(<VerifyCertificatePage />) },

  // Authentication pages
  { path: '/forgot-password', element: page(<ForgotPasswordPage />) },
  { path: '/reset-password', element: page(<ResetPasswordPage />) },
  { path: '/verify-email', element: page(<VerifyEmailPage />) },

  // Shared component reference
  { path: '/ui', element: page(<KitchenSinkPage />) },

  // Unknown routes return to the public homepage
  { path: '*', element: <Navigate to="/" replace /> },
])
