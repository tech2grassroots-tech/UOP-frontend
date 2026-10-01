import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Spinner } from '@/components/ui/spinner'

/**
 * Every route is lazy so one heavy screen never slows the first paint of
 * another. `/ui` is the shared component reference: keep it in the app so it
 * cannot drift from the kit it documents.
 */
const lazyRoute = <T extends Record<string, React.ComponentType>>(
  loader: () => Promise<T>,
  name: keyof T,
) => lazy(() => loader().then((module) => ({ default: module[name] })))

const KitchenSinkPage = lazyRoute(() => import('./kitchen-sink'), 'KitchenSinkPage')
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
const EnrollPage = lazyRoute(() => import('@/features/enrollment/enroll-page'), 'EnrollPage')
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
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  { path: '/dashboard', element: page(<DashboardPage />) },
  { path: '/courses/:slug', element: page(<CourseDetailsPage />) },
  { path: '/courses/:slug/enroll', element: page(<EnrollPage />) },
  // No lesson in the URL means "pick up where I left off" - the page redirects.
  { path: '/courses/:slug/learn', element: page(<LessonPlayerPage />) },
  { path: '/courses/:slug/learn/:lessonId', element: page(<LessonPlayerPage />) },
  { path: '/courses/:slug/assessment', element: page(<AssessmentPage />) },

  { path: '/certificates', element: page(<CertificatesPage />) },
  { path: '/certificates/:id', element: page(<CertificateDetailsPage />) },

  // Public, no session required.
  { path: '/verify', element: page(<VerifyCertificatePage />) },
  { path: '/verify/:code', element: page(<VerifyCertificatePage />) },

  // Arrived at from an email link.
  { path: '/forgot-password', element: page(<ForgotPasswordPage />) },
  { path: '/reset-password', element: page(<ResetPasswordPage />) },
  { path: '/verify-email', element: page(<VerifyEmailPage />) },
  { path: '/ui', element: page(<KitchenSinkPage />) },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
])
