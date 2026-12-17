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
  LearnerProject,
  LearnerPortfolio,
  AdminExpertApplication,
  AdminExpertApplicationSummary,
  ExpertApplicationFile,
  FileLink,
  MyExpertApplication,
  AdminCourse,
  AdminCourseSubmission,
  AdminCourseSubmissionSummary,
  AuthoredCourse,
  AuthoredCourseSummary,
  CourseMedia,
  AdminListing,
  AdminMarketplaceApplication,
  ExpertConnection,
  ExpertProfile,
  ExpertSummary,
  MyConnection,
  ListingDetail,
  ListingExpert,
  ListingSummary,
  MyMarketplaceApplication,
} from './types'

/**
 * Real API implementation. Endpoint paths are placeholders until the backend
 * contract is published - update them here only, nothing else moves.
 */
export const httpClient: UopClient = {
  getProfile: () => http.get<LearnerProfile>('/me').then((r) => r.data),

  updateProfile: (input) =>
  http.patch<LearnerProfile>('/me', input).then((r) => r.data),

    listProjects: () =>
    http.get<LearnerProject[]>('/me/projects').then((r) => r.data),

  createProject: (input) =>
    http.post<LearnerProject>('/me/projects', input).then((r) => r.data),

  updateProject: (id, input) =>
    http.patch<LearnerProject>(`/me/projects/${id}`, input).then((r) => r.data),

  deleteProject: (id) =>
    http.delete<void>(`/me/projects/${id}`).then(() => undefined),

  listAcademies: () => http.get<Academy[]>('/academies').then((r) => r.data),

  listProgrammes: (academyId) =>
    http.get<Programme[]>(`/academies/${academyId}/programmes`).then((r) => r.data),

  listCourses: (params) =>
    http.get<Paginated<CourseSummary>>('/courses', { params }).then((r) => r.data),

  getPortfolio: (learnerId) =>
    http.get<LearnerPortfolio>(`/portfolios/${encodeURIComponent(learnerId)}`).then((r) => r.data),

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

  /* Expert applications -------------------------------------------------- */

  getMyExpertApplication: () =>
    http.get<MyExpertApplication>('/me/expert-application').then((r) => r.data),

  uploadExpertFile: (kind, file) => {
    const form = new FormData()
    form.append('kind', kind)
    form.append('file', file)
    // The instance defaults to JSON, which would make axios serialise the form.
    // Uploads of up to 10 MB get a longer timeout for slow connections.
    return http
      .post<ExpertApplicationFile>('/me/expert-application/files', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120_000,
      })
      .then((r) => r.data)
  },

  submitExpertApplication: (input) =>
    http.post<MyExpertApplication>('/me/expert-application', input).then((r) => r.data),

  resubmitExpertApplication: (input) =>
    http.post<MyExpertApplication>('/me/expert-application/resubmit', input).then((r) => r.data),

  withdrawExpertApplication: () =>
    http.post<MyExpertApplication>('/me/expert-application/withdraw').then((r) => r.data),

  listExpertApplications: (params) =>
    http
      .get<Paginated<AdminExpertApplicationSummary>>('/admin/expert-applications', { params })
      .then((r) => r.data),

  getExpertApplication: (id) =>
    http.get<AdminExpertApplication>(`/admin/expert-applications/${id}`).then((r) => r.data),

  getExpertFileLink: (applicationId, fileId) =>
    http
      .post<FileLink>(`/admin/expert-applications/${applicationId}/files/${fileId}/link`)
      .then((r) => r.data),

  decideExpertApplication: (id, input) =>
    http
      .post<AdminExpertApplication>(`/admin/expert-applications/${id}/decision`, input)
      .then((r) => r.data),

  /* Course authoring ------------------------------------------------------ */

  listMyCourses: () => http.get<AuthoredCourseSummary[]>('/me/courses').then((r) => r.data),

  createCourse: (title) => http.post<AuthoredCourse>('/me/courses', { title }).then((r) => r.data),

  getMyCourse: (id) => http.get<AuthoredCourse>(`/me/courses/${id}`).then((r) => r.data),

  saveCourseDraft: (id, content) =>
    http.put<AuthoredCourse>(`/me/courses/${id}/draft`, { content }).then((r) => r.data),

  startCourseEdit: (id) => http.post<AuthoredCourse>(`/me/courses/${id}/draft`).then((r) => r.data),

  discardCourseDraft: (id) =>
    http.delete<AuthoredCourse>(`/me/courses/${id}/draft`).then((r) => r.data),

  submitCourse: (id) => http.post<AuthoredCourse>(`/me/courses/${id}/submit`).then((r) => r.data),

  deleteCourse: (id) => http.delete(`/me/courses/${id}`).then(() => undefined),

  uploadCourseImage: (id, file) => {
    const form = new FormData()
    form.append('file', file)
    return http
      .post<CourseMedia>(`/me/courses/${id}/images`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60_000,
      })
      .then((r) => r.data)
  },

  listCourseSubmissions: (params) =>
    http
      .get<Paginated<AdminCourseSubmissionSummary>>('/admin/course-submissions', { params })
      .then((r) => r.data),

  getCourseSubmission: (id) =>
    http.get<AdminCourseSubmission>(`/admin/course-submissions/${id}`).then((r) => r.data),

  decideCourseSubmission: (id, input) =>
    http
      .post<AdminCourseSubmission>(`/admin/course-submissions/${id}/decision`, input)
      .then((r) => r.data),

  listAdminCourses: (params) =>
    http.get<Paginated<AdminCourse>>('/admin/courses', { params }).then((r) => r.data),

  takeDownCourse: (id, input) =>
    http.post<AdminCourse>(`/admin/courses/${id}/takedown`, input).then((r) => r.data),

  restoreCourse: (id, input) =>
    http.post<AdminCourse>(`/admin/courses/${id}/restore`, input).then((r) => r.data),

  /* Marketplace ---------------------------------------------------------- */

  listListings: (params) =>
    http.get<Paginated<ListingSummary>>('/marketplace/listings', { params }).then((r) => r.data),

  getListing: (id) => http.get<ListingDetail>(`/marketplace/listings/${id}`).then((r) => r.data),

  applyToListing: (id, { note, cv }) => {
    const form = new FormData()
    form.append('note', note)
    if (cv) form.append('file', cv)
    return http
      .post<MyMarketplaceApplication>(`/marketplace/listings/${id}/applications`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120_000,
      })
      .then((r) => r.data)
  },

  listMyMarketplaceApplications: () =>
    http.get<MyMarketplaceApplication[]>('/me/marketplace/applications').then((r) => r.data),

  withdrawMarketplaceApplication: (id) =>
    http.post<MyMarketplaceApplication>(`/me/marketplace/applications/${id}/withdraw`).then((r) => r.data),

  listAdminListings: (params) =>
    http.get<Paginated<AdminListing>>('/admin/marketplace/listings', { params }).then((r) => r.data),

  getAdminListing: (id) => http.get<AdminListing>(`/admin/marketplace/listings/${id}`).then((r) => r.data),

  createListing: (input) => http.post<AdminListing>('/admin/marketplace/listings', input).then((r) => r.data),

  updateListing: (id, input) =>
    http.put<AdminListing>(`/admin/marketplace/listings/${id}`, input).then((r) => r.data),

  publishListing: (id) =>
    http.post<AdminListing>(`/admin/marketplace/listings/${id}/publish`).then((r) => r.data),

  closeListing: (id) => http.post<AdminListing>(`/admin/marketplace/listings/${id}/close`).then((r) => r.data),

  deleteListing: (id) => http.delete(`/admin/marketplace/listings/${id}`).then(() => undefined),

  listListingExperts: () => http.get<ListingExpert[]>('/admin/marketplace/experts').then((r) => r.data),

  listListingApplications: (id, params) =>
    http
      .get<Paginated<AdminMarketplaceApplication>>(`/admin/marketplace/listings/${id}/applications`, { params })
      .then((r) => r.data),

  setMarketplaceApplicationStatus: (id, input) =>
    http
      .post<AdminMarketplaceApplication>(`/admin/marketplace/applications/${id}/status`, input)
      .then((r) => r.data),

  getMarketplaceCvLink: (id) =>
    http.post<FileLink>(`/admin/marketplace/applications/${id}/cv-link`).then((r) => r.data),

  /* Learner-expert connections ----------------------------------------- */

  listExperts: (params) => http.get<Paginated<ExpertSummary>>('/experts', { params }).then((r) => r.data),

  getExpert: (id) => http.get<ExpertProfile>(`/experts/${id}`).then((r) => r.data),

  requestConnection: (expertId, note) =>
    http.post<MyConnection>(`/experts/${expertId}/connection`, note ? { note } : {}).then((r) => r.data),

  listMyConnections: () => http.get<MyConnection[]>('/me/connections').then((r) => r.data),

  cancelConnection: (id) => http.post<MyConnection>(`/me/connections/${id}/cancel`).then((r) => r.data),

  removeConnection: (id) => http.post<MyConnection>(`/me/connections/${id}/remove`).then((r) => r.data),

  listExpertConnections: (params) =>
    http.get<Paginated<ExpertConnection>>('/me/expert-connections', { params }).then((r) => r.data),

  respondToConnection: (id, decision) =>
    http.post<ExpertConnection>(`/me/expert-connections/${id}/${decision}`).then((r) => r.data),

  removeExpertConnection: (id) =>
    http.post<ExpertConnection>(`/me/expert-connections/${id}/remove`).then((r) => r.data),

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
