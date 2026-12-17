import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { Spinner } from '@/components/ui/spinner'
import { RequireAuth } from './require-auth'

/**
 * Every route is lazy-loaded so one heavy screen never slows
 * the first paint of another.
 *
 * `/`  → marketing landing page
 * `/ui` → shared component reference
 *
 * Learner screens sit under `RequireAuth`. That guard is for the experience
 * only: the API checks the session on every request regardless.
 */

const lazyRoute = <T extends Record<string, React.ComponentType>>(
  loader: () => Promise<T>,
  name: keyof T,
) => lazy(() => loader().then((module) => ({ default: module[name] })))

const KitchenSinkPage = lazyRoute(() => import('./kitchen-sink'), 'KitchenSinkPage')

const LandingPage = lazy(() =>
  import('@/features/landing/page').then((module) => ({
    default: module.LandingPage,
  })),
)

const DashboardPage = lazyRoute(
  () => import('@/features/dashboard/dashboard-page'),
  'DashboardPage',
)
const ProfilePage = lazyRoute(
  () => import('@/features/profile/profile-page'),
  'ProfilePage',
)

const ProjectsPage = lazyRoute(
  () => import('@/features/projects/projects-page'),
  'ProjectsPage',
)

const SkillsPage = lazyRoute(() => import('@/features/skills/skills-page'), 'SkillsPage')

const CoursesPage = lazyRoute(() => import('@/features/courses/courses-page'), 'CoursesPage')

const AcademiesPage = lazyRoute(
  () => import('@/features/academies/academies-page'),
  'AcademiesPage',
)

const ProgrammePage = lazyRoute(
  () => import('@/features/academies/programme-page'),
  'ProgrammePage',
)

// Lazy so the role check (and the API layer it needs) stays out of the first load.
const RequireAdmin = lazy(() =>
  import('./require-role').then(({ RequireRole }) => ({
    default: () => <RequireRole role="admin" />,
  })),
)

const AdminExpertApplicationsPage = lazyRoute(
  () => import('@/features/admin/admin-page'),
  'AdminExpertApplicationsPage',
)

const AdminCourseReviewsPage = lazyRoute(
  () => import('@/features/admin/admin-page'),
  'AdminCourseReviewsPage',
)

const AdminPublishedCoursesPage = lazyRoute(
  () => import('@/features/admin/admin-page'),
  'AdminPublishedCoursesPage',
)

const AdminMarketplacePage = lazyRoute(
  () => import('@/features/admin/admin-page'),
  'AdminMarketplacePage',
)

const AdminIndexRedirect = lazyRoute(
  () => import('@/features/admin/admin-page'),
  'AdminIndexRedirect',
)

const ExpertApplicationPage = lazyRoute(
  () => import('@/features/admin/expert-application-page'),
  'ExpertApplicationPage',
)

const CourseSubmissionPage = lazyRoute(
  () => import('@/features/admin/course-submission-page'),
  'CourseSubmissionPage',
)

const BecomeExpertPage = lazyRoute(
  () => import('@/features/experts/become-expert-page'),
  'BecomeExpertPage',
)

const RequireExpert = lazy(() =>
  import('./require-role').then(({ RequireRole }) => ({
    default: () => <RequireRole role="expert" />,
  })),
)

const MyCoursesPage = lazyRoute(() => import('@/features/teach/my-courses-page'), 'MyCoursesPage')

const CourseEditorPage = lazyRoute(
  () => import('@/features/teach/course-editor-page'),
  'CourseEditorPage',
)

const MarketplacePage = lazyRoute(() => import('@/features/marketplace/marketplace-page'), 'MarketplacePage')

const ListingPage = lazyRoute(() => import('@/features/marketplace/listing-page'), 'ListingPage')

const MyApplicationsPage = lazyRoute(
  () => import('@/features/marketplace/my-applications-page'),
  'MyApplicationsPage',
)

const ExpertsPage = lazyRoute(() => import('@/features/connections/experts-page'), 'ExpertsPage')

const ExpertPage = lazyRoute(() => import('@/features/connections/expert-page'), 'ExpertPage')

const MyConnectionsPage = lazyRoute(
  () => import('@/features/connections/my-connections-page'),
  'MyConnectionsPage',
)

const ExpertConnectionsPage = lazyRoute(
  () => import('@/features/connections/expert-connections-page'),
  'ExpertConnectionsPage',
)

const ListingAdminPage = lazyRoute(
  () => import('@/features/admin/listing-admin-page'),
  'ListingAdminPage',
)

const PortfolioPage = lazyRoute(
  () => import('@/features/portfolio/portfolio-page'),
  'PortfolioPage',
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

  // Public catalogue
  { path: '/courses', element: page(<CoursesPage />) },
  { path: '/courses/:slug', element: page(<CourseDetailsPage />) },
  { path: '/academies', element: page(<AcademiesPage />) },
  {
    path: '/academies/:academyId/programmes/:programmeId',
    element: page(<ProgrammePage />),
  },

  // Public marketplace: browsing needs no account; applying does.
  { path: '/marketplace', element: page(<MarketplacePage />) },
  { path: '/marketplace/:listingId', element: page(<ListingPage />) },

  // Public expert directory and profiles: connecting needs sign-in.
  { path: '/experts', element: page(<ExpertsPage />) },
  { path: '/experts/:expertId', element: page(<ExpertPage />) },

  // Public, opt-in learner portfolio
  { path: '/portfolio/:learnerId', element: page(<PortfolioPage />) },

  // Learner routes: signed-out visitors are asked to sign in at the same URL.
  {
    element: <RequireAuth />,
    children: [
      { path: '/dashboard', element: page(<DashboardPage />) },
      { path: '/profile', element: page(<ProfilePage />) },
      { path: '/skills', element: page(<SkillsPage />) },
      { path: '/projects', element: page(<ProjectsPage />) },
      { path: '/courses/:slug/enroll', element: page(<EnrollPage />) },
      { path: '/courses/:slug/learn', element: page(<LessonPlayerPage />) },
      { path: '/courses/:slug/learn/:lessonId', element: page(<LessonPlayerPage />) },
      { path: '/courses/:slug/assessment', element: page(<AssessmentPage />) },
      { path: '/certificates', element: page(<CertificatesPage />) },
      { path: '/certificates/:id', element: page(<CertificateDetailsPage />) },
      { path: '/become-an-expert', element: page(<BecomeExpertPage />) },
      { path: '/marketplace/applications', element: page(<MyApplicationsPage />) },
      { path: '/connections', element: page(<MyConnectionsPage />) },

      // Expert screens: courses the expert writes. The API checks the role and ownership.
      {
        element: page(<RequireExpert />),
        children: [
          { path: '/teach', element: page(<MyCoursesPage />) },
          { path: '/teach/courses/:courseId', element: page(<CourseEditorPage />) },
          { path: '/teach/connections', element: page(<ExpertConnectionsPage />) },
        ],
      },

      // Admin screens: the role check is for the experience; the API enforces it too.
      {
        element: page(<RequireAdmin />),
        children: [
          // Each section has its own address for the admin sidebar. `/admin` and the
          // old `/admin?section=...` links redirect to them.
          { path: '/admin', element: page(<AdminIndexRedirect />) },
          { path: '/admin/expert-applications', element: page(<AdminExpertApplicationsPage />) },
          { path: '/admin/course-submissions', element: page(<AdminCourseReviewsPage />) },
          { path: '/admin/courses', element: page(<AdminPublishedCoursesPage />) },
          { path: '/admin/marketplace', element: page(<AdminMarketplacePage />) },
          {
            path: '/admin/expert-applications/:applicationId',
            element: page(<ExpertApplicationPage />),
          },
          {
            path: '/admin/course-submissions/:submissionId',
            element: page(<CourseSubmissionPage />),
          },
          { path: '/admin/marketplace/new', element: page(<ListingAdminPage />) },
          { path: '/admin/marketplace/:listingId', element: page(<ListingAdminPage />) },
        ],
      },
    ],
  },

  // Public certificate verification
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
