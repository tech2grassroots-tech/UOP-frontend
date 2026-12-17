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
 UpdateLearnerProfileInput,
 LearnerProject,
 LearnerProjectInput,
 LearnerPortfolio,
 AdminExpertApplication,
 AdminExpertApplicationSummary,
 ExpertApplicationFile,
 ExpertApplicationInput,
 ExpertApplicationStatus,
 ExpertDecision,
 ExpertFileKind,
 ExpertResubmissionInput,
 FileLink,
 MyExpertApplication,
 AdminCourseSubmission,
 AdminCourseSubmissionSummary,
 AuthoredCourse,
 AuthoredCourseSummary,
 CourseDecision,
 CourseDraftContent,
 CourseMedia,
 CourseSubmissionStatus,
 AdminCourse,
 CourseListStatus,
 CourseTakedownKind,
 AdminListing,
 AdminMarketplaceApplication,
 ListingDetail,
 ListingExpert,
 ListingInput,
 ListingKind,
 ListingStatus,
 ListingSummary,
 MarketplaceApplicationStatus,
 MyMarketplaceApplication,
 WorkMode,
 ExpertConnection,
 ExpertProfile,
 ExpertSummary,
 MyConnection,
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
  updateProfile(input: UpdateLearnerProfileInput): Promise<LearnerProfile>
    listProjects(): Promise<LearnerProject[]>
  createProject(input: LearnerProjectInput): Promise<LearnerProject>
  updateProject(id: string, input: LearnerProjectInput): Promise<LearnerProject>
  deleteProject(id: string): Promise<void>
  listAcademies(): Promise<Academy[]>
  listProgrammes(academyId: string): Promise<Programme[]>
  listCourses(params?: {
    search?: string
    page?: number
    pageSize?: number
    /** Only courses in this programme, in the programme's order. */
    programmeId?: string
  }): Promise<Paginated<CourseSummary>>
  /** Public, opt-in learner portfolio. Rejects with 404 when private or unknown. */
  getPortfolio(learnerId: string): Promise<LearnerPortfolio>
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

  /* Expert applications -------------------------------------------------- */
  getMyExpertApplication(): Promise<MyExpertApplication>
  /** Stores a CV or ID ahead of submitting; returns the ID to submit with. */
  uploadExpertFile(kind: ExpertFileKind, file: File): Promise<ExpertApplicationFile>
  submitExpertApplication(input: ExpertApplicationInput): Promise<MyExpertApplication>
  resubmitExpertApplication(input: ExpertResubmissionInput): Promise<MyExpertApplication>
  withdrawExpertApplication(): Promise<MyExpertApplication>

  /* Admin ---------------------------------------------------------------- */
  listExpertApplications(params: {
    status?: ExpertApplicationStatus
    page?: number
  }): Promise<Paginated<AdminExpertApplicationSummary>>
  getExpertApplication(id: string): Promise<AdminExpertApplication>
  /** A 5-minute download link. The API logs every link it issues. */
  getExpertFileLink(applicationId: string, fileId: string): Promise<FileLink>
  decideExpertApplication(
    id: string,
    input: { decision: ExpertDecision; note?: string },
  ): Promise<AdminExpertApplication>

  /* Course authoring (experts) ------------------------------------------- */
  listMyCourses(): Promise<AuthoredCourseSummary[]>
  createCourse(title: string): Promise<AuthoredCourse>
  getMyCourse(id: string): Promise<AuthoredCourse>
  /** Saves the whole draft. Unfinished work is accepted; submission checks everything. */
  saveCourseDraft(id: string, content: CourseDraftContent): Promise<AuthoredCourse>
  /** Copies a published course into a new draft for editing. */
  startCourseEdit(id: string): Promise<AuthoredCourse>
  discardCourseDraft(id: string): Promise<AuthoredCourse>
  submitCourse(id: string): Promise<AuthoredCourse>
  /** Only courses that were never published. */
  deleteCourse(id: string): Promise<void>
  uploadCourseImage(id: string, file: File): Promise<CourseMedia>

  /* Course review (admins) ------------------------------------------------ */
  listCourseSubmissions(params: {
    status?: CourseSubmissionStatus
    page?: number
  }): Promise<Paginated<AdminCourseSubmissionSummary>>
  getCourseSubmission(id: string): Promise<AdminCourseSubmission>
  /** `programmeId`: place the course (approval only); null removes it; omit to keep. */
  decideCourseSubmission(
    id: string,
    input: { decision: CourseDecision; note?: string; programmeId?: string | null },
  ): Promise<AdminCourseSubmission>

  /** Published courses, for takedown (admins). */
  listAdminCourses(params: { status?: CourseListStatus; search?: string; page?: number }): Promise<Paginated<AdminCourse>>
  takeDownCourse(id: string, input: { kind: CourseTakedownKind; reason: string }): Promise<AdminCourse>
  restoreCourse(id: string, input: { reason?: string }): Promise<AdminCourse>

  /* Marketplace ---------------------------------------------------------- */
  /** Public: open listings only. */
  listListings(params: {
    kind?: ListingKind
    workMode?: WorkMode
    search?: string
    page?: number
  }): Promise<Paginated<ListingSummary>>
  /** Public: published and closed listings. Includes the viewer's application when signed in. */
  getListing(id: string): Promise<ListingDetail>
  /** Multipart: a note and an optional PDF CV. */
  applyToListing(id: string, input: { note: string; cv?: File }): Promise<MyMarketplaceApplication>
  listMyMarketplaceApplications(): Promise<MyMarketplaceApplication[]>
  withdrawMarketplaceApplication(id: string): Promise<MyMarketplaceApplication>

  /* Marketplace (admins) ------------------------------------------------- */
  listAdminListings(params: { status?: ListingStatus; search?: string; page?: number }): Promise<Paginated<AdminListing>>
  getAdminListing(id: string): Promise<AdminListing>
  /** New listings are drafts. */
  createListing(input: ListingInput): Promise<AdminListing>
  updateListing(id: string, input: ListingInput): Promise<AdminListing>
  publishListing(id: string): Promise<AdminListing>
  closeListing(id: string): Promise<AdminListing>
  /** Drafts only. */
  deleteListing(id: string): Promise<void>
  /** Approved experts, for expert-service listings. */
  listListingExperts(): Promise<ListingExpert[]>
  listListingApplications(
    id: string,
    params: { status?: MarketplaceApplicationStatus; page?: number },
  ): Promise<Paginated<AdminMarketplaceApplication>>
  /** Emails the applicant, with the note if given. */
  setMarketplaceApplicationStatus(
    id: string,
    input: { status: MarketplaceApplicationStatus; note?: string },
  ): Promise<AdminMarketplaceApplication>
  /** A 5-minute download link. The API logs every link it issues. */
  getMarketplaceCvLink(id: string): Promise<FileLink>

  /* Learner-expert connections ----------------------------------------- */
  /** Public directory of approved experts. */
  listExperts(params: { search?: string; page?: number }): Promise<Paginated<ExpertSummary>>
  /** Public. Includes the viewer's standing when signed in. */
  getExpert(id: string): Promise<ExpertProfile>
  /** Emails the expert. Rejects with 409 when a request is open, connected or recently declined. */
  requestConnection(expertId: string, note?: string): Promise<MyConnection>
  listMyConnections(): Promise<MyConnection[]>
  cancelConnection(id: string): Promise<MyConnection>
  removeConnection(id: string): Promise<MyConnection>

  /* Connections (experts) ------------------------------------------------ */
  listExpertConnections(params: { status: 'pending' | 'accepted'; page?: number }): Promise<Paginated<ExpertConnection>>
  /** Accepting emails the learner; declining does not. */
  respondToConnection(id: string, decision: 'accept' | 'decline'): Promise<ExpertConnection>
  removeExpertConnection(id: string): Promise<ExpertConnection>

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
