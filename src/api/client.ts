import type {
  Academy,
  Assessment,
  AssessmentResult,
  AuthActionResult,
  BankTransferDetails,
  Certificate,
  CertificateVerification,
  CourseDetail,
  CoursePlayer,
  CourseSummary,
  Enrollment,
  LearnerProfile,
  LessonDetail,
  OrderSummary,
  Paginated,
  PaymentMethod,
  PaymentMethodId,
  Programme,
  PromoCodeResult,
  UssdBankCode,
} from './types'

/**
 * The seam between the UI and the backend.
 *
 * Screens never call `fetch`/`axios` directly - they call query hooks, which
 * call this client. Swapping the mock implementation for the HTTP one is a
 * one-line change in `resolveClient()` below; no screen is touched.
 */
export interface UopClient {
  getProfile(): Promise<LearnerProfile>
  listAcademies(): Promise<Academy[]>
  listProgrammes(academyId: string): Promise<Programme[]>
  listCourses(params?: {
    search?: string
    page?: number
    pageSize?: number
  }): Promise<Paginated<CourseSummary>>
  getCourse(slug: string): Promise<CourseDetail>
  listEnrollments(): Promise<Enrollment[]>
  /** Courses the learner has started but not finished, for the dashboard. */
  listInProgress(): Promise<Array<{ course: CourseSummary; enrollment: Enrollment }>>
  listRecommended(): Promise<CourseSummary[]>
  enroll(courseId: string): Promise<Enrollment>

  /* Lesson player ------------------------------------------------------- */
  getCoursePlayer(courseSlug: string): Promise<CoursePlayer>
  getLesson(courseSlug: string, lessonId: string): Promise<LessonDetail>

  /* Checkout ------------------------------------------------------------- */
  getOrderSummary(slug: string): Promise<OrderSummary>
  listPaymentMethods(): Promise<PaymentMethod[]>
  getBankTransferDetails(slug: string): Promise<BankTransferDetails>
  getUssdCodes(slug: string): Promise<UssdBankCode[]>
  applyPromoCode(slug: string, code: string): Promise<PromoCodeResult>
  completeEnrollment(slug: string, method: PaymentMethodId): Promise<Enrollment>
  completeLesson(courseId: string, lessonId: string): Promise<Enrollment>
  getAssessment(courseSlug: string): Promise<Assessment>
  submitAssessment(
    assessmentId: string,
    answers: Record<string, string>,
  ): Promise<AssessmentResult>

  listCertificates(): Promise<Certificate[]>
  getCertificate(id: string): Promise<Certificate>
  /** Public lookup: no session required. */
  verifyCertificate(code: string): Promise<CertificateVerification>

  /* Password and account ------------------------------------------------- */
  requestPasswordReset(email: string): Promise<AuthActionResult>
  resetPassword(token: string, password: string): Promise<AuthActionResult>
  verifyEmail(token: string): Promise<AuthActionResult>
  resendVerificationEmail(email: string): Promise<AuthActionResult>
}

/**
 * `VITE_API_BASE_URL` unset -> mock data, so the app runs before the backend
 * exists. Set it in `.env.local` to hit the real API.
 */
export async function resolveClient(): Promise<UopClient> {
  if (import.meta.env.VITE_API_BASE_URL) {
    const { httpClient } = await import('./http-client')
    return httpClient
  }
  const { mockClient } = await import('./mock-client')
  return mockClient
}

let cached: Promise<UopClient> | undefined

export function getClient(): Promise<UopClient> {
  cached ??= resolveClient()
  return cached
}
