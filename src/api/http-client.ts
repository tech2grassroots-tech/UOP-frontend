import { http } from '@/lib/http'
import type { UopClient } from './client'
import type {
  Academy,
  AuthActionResult,
  BankTransferDetails,
  CertificateVerification,
  Assessment,
  AssessmentResult,
  Certificate,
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
 * Real API implementation. Endpoint paths are placeholders until the backend
 * contract is published - update them here only, nothing else moves.
 */
export const httpClient: UopClient = {
  getProfile: () => http.get<LearnerProfile>('/me').then((r) => r.data),

  listAcademies: () => http.get<Academy[]>('/academies').then((r) => r.data),

  listProgrammes: (academyId) =>
    http.get<Programme[]>(`/academies/${academyId}/programmes`).then((r) => r.data),

  listCourses: (params) =>
    http.get<Paginated<CourseSummary>>('/courses', { params }).then((r) => r.data),

  getCourse: (slug) => http.get<CourseDetail>(`/courses/${slug}`).then((r) => r.data),

  listEnrollments: () => http.get<Enrollment[]>('/me/enrollments').then((r) => r.data),

  listInProgress: () =>
    http
      .get<Array<{ course: CourseSummary; enrollment: Enrollment }>>('/me/enrollments/in-progress')
      .then((r) => r.data),

  listRecommended: () =>
    http.get<CourseSummary[]>('/me/recommendations').then((r) => r.data),

  enroll: (courseId) =>
    http.post<Enrollment>('/me/enrollments', { courseId }).then((r) => r.data),

  getCoursePlayer: (courseSlug) =>
    http.get<CoursePlayer>(`/courses/${courseSlug}/player`).then((r) => r.data),

  getLesson: (courseSlug, lessonId) =>
    http.get<LessonDetail>(`/courses/${courseSlug}/lessons/${lessonId}`).then((r) => r.data),

  completeLesson: (courseId, lessonId) =>
    http
      .post<Enrollment>(`/me/enrollments/${courseId}/lessons/${lessonId}/complete`)
      .then((r) => r.data),

  getAssessment: (courseSlug) =>
    http.get<Assessment>(`/courses/${courseSlug}/assessment`).then((r) => r.data),

  submitAssessment: (assessmentId, answers) =>
    http
      .post<AssessmentResult>(`/assessments/${assessmentId}/submissions`, { answers })
      .then((r) => r.data),

  listCertificates: () => http.get<Certificate[]>('/me/certificates').then((r) => r.data),

  getCertificate: (id) => http.get<Certificate>(`/me/certificates/${id}`).then((r) => r.data),

  verifyCertificate: (code) =>
    http
      .get<CertificateVerification>(`/certificates/verify/${encodeURIComponent(code)}`)
      .then((r) => r.data),

  /* Password and account ------------------------------------------------- */

  requestPasswordReset: (email) =>
    http.post<AuthActionResult>('/auth/password/forgot', { email }).then((r) => r.data),

  resetPassword: (token, password) =>
    http.post<AuthActionResult>('/auth/password/reset', { token, password }).then((r) => r.data),

  verifyEmail: (token) =>
    http.post<AuthActionResult>('/auth/email/verify', { token }).then((r) => r.data),

  resendVerificationEmail: (email) =>
    http.post<AuthActionResult>('/auth/email/resend', { email }).then((r) => r.data),

  /* Checkout ------------------------------------------------------------- */

  getOrderSummary: (slug) =>
    http.get<OrderSummary>(`/courses/${slug}/order`).then((r) => r.data),

  listPaymentMethods: () => http.get<PaymentMethod[]>('/payment-methods').then((r) => r.data),

  getBankTransferDetails: (slug) =>
    http.get<BankTransferDetails>(`/courses/${slug}/order/bank-transfer`).then((r) => r.data),

  getUssdCodes: (slug) =>
    http.get<UssdBankCode[]>(`/courses/${slug}/order/ussd`).then((r) => r.data),

  applyPromoCode: (slug, code) =>
    http.post<PromoCodeResult>(`/courses/${slug}/order/promo`, { code }).then((r) => r.data),

  completeEnrollment: (slug, method: PaymentMethodId) =>
    http.post<Enrollment>(`/courses/${slug}/order/complete`, { method }).then((r) => r.data),
}
