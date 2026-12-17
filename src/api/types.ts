/**
 * Domain models. These mirror what the API is expected to return - when the
 * backend contract lands, these are the only shapes that change.
 */

export type EnrollmentStatus = 'not-started' | 'in-progress' | 'completed'

export interface Paginated<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
}

export interface Academy {
  id: string
  name: string
  slug: string
  description: string
  programmeCount: number
}

export interface Programme {
  id: string
  academyId: string
  title: string
  summary: string
  courseCount: number
  durationMinutes: number
}

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced'

export interface Money {
  /** Minor units are not used: the platform prices in whole naira. */
  amount: number
  currency: 'NGN'
}

export interface CourseSummary {
  id: string
  slug: string
  title: string
  summary: string
  thumbnailUrl?: string
  level: CourseLevel
  durationMinutes: number
  lessonCount: number
  instructorName: string
  isBestseller?: boolean
  rating?: number
  ratingCount?: number
  price: Money
  /** Set when the course is discounted; this is the pre-discount price. */
  originalPrice?: Money
}

export interface Instructor {
  id: string
  name: string
  title: string
  bio: string
  avatarUrl?: string
  /** An approved expert with a public profile at /experts/:id. */
  hasProfile?: boolean
}

export type LessonType = 'video' | 'reading' | 'quiz'

export interface Lesson {
  id: string
  title: string
  durationMinutes: number
  type: LessonType
  isComplete: boolean
  /** Position within its module, 1-based. */
  order?: number
  /** Locked until the previous lesson is complete. */
  isLocked?: boolean
}

export interface LessonResource {
  id: string
  label: string
  sizeLabel?: string
  url: string
}

export interface LessonDetail extends Lesson {
  moduleId: string
  moduleTitle: string
  courseSlug: string
  courseTitle: string
  /** Position in the whole course, 1-based, for "Lesson 2 of 15". */
  indexInCourse: number
  lessonCount: number
  videoUrl?: string
  posterUrl?: string
  /** A hosted video (free courses: YouTube). Play it with the provider's embed, not `videoUrl`. */
  video?: { provider: 'youtube'; id: string }
  body: string
  resources: LessonResource[]
  previousLessonId?: string
  nextLessonId?: string
}

export interface PlayerModule {
  id: string
  title: string
  lessons: Lesson[]
}

/** Everything the lesson player's curriculum rail and progress bar need. */
export interface CoursePlayer {
  courseId: string
  courseSlug: string
  courseTitle: string
  modules: PlayerModule[]
  /** 0-100 */
  progress: number
  lessonCount: number
  completedCount: number
  currentLessonId: string
}

export interface Module {
  id: string
  title: string
  lessons: Lesson[]
}

export interface CourseFaq {
  question: string
  answer: string
}

export interface CourseReview {
  id: string
  author: string
  rating: number
  body: string
  createdAt: string
}

export interface CourseDetail extends CourseSummary {
  /** Long-form copy for the Overview tab. */
  about: string
  outcomes: string[]
  /** Bullet list rendered in the "What's Included" aside. */
  includes: string[]
  instructor: Instructor
  modules: Module[]
  reviews: CourseReview[]
  faqs: CourseFaq[]
  /** Human-readable urgency line, e.g. "Discount ends in 2 days". */
  discountEndsLabel?: string
  guaranteeLabel?: string
  heroImageUrl?: string
  category?: string
}

export type PaymentMethodId = 'card' | 'bank-transfer' | 'ussd'

export interface PaymentMethod {
  id: PaymentMethodId
  label: string
  description: string
}

export interface UssdBankCode {
  bank: string
  code: string
}

export interface BankTransferDetails {
  bankName: string
  accountName: string
  accountNumber: string
  reference: string
}

export interface OrderSummary {
  course: Pick<CourseSummary, 'id' | 'slug' | 'title' | 'instructorName' | 'thumbnailUrl'>
  originalPrice: Money
  discount: Money
  total: Money
  discountEndsLabel?: string
  guaranteeLabel?: string
}

export interface PromoCodeResult {
  valid: boolean
  message: string
  /** Present when valid: the recalculated summary. */
  summary?: OrderSummary
}

export interface Enrollment {
  courseId: string
  status: EnrollmentStatus
  /** 0-100 */
  progress: number
  lastLessonId?: string
  enrolledAt: string
}

export interface QuizOption {
  id: string
  label: string
}

export interface QuizQuestion {
  id: string
  prompt: string
  options: QuizOption[]
}

export interface Assessment {
  id: string
  courseId: string
  courseSlug: string
  courseTitle: string
  title: string
  /** Percentage needed to pass. */
  passMark: number
  durationMinutes: number
  /** Total attempts a learner gets, including the first. */
  maxAttempts: number
  attemptsUsed: number
  passed: boolean
  questions: QuizQuestion[]
}

export interface QuestionOutcome {
  questionId: string
  prompt: string
  selectedOptionId?: string
  correctOptionId: string
  isCorrect: boolean
}

export interface AssessmentResult {
  assessmentId: string
  score: number
  passMark: number
  passed: boolean
  attempt: number
  maxAttempts: number
  submittedAt: string
  correctCount: number
  questionCount: number
  /**
   * Per-question breakdown. Released once the learner passes or runs out of
   * attempts, so answers cannot be harvested by failing on purpose.
   */
  outcomes?: QuestionOutcome[]
  /** Set when passing issued a certificate. */
  certificateId?: string
}

export interface Certificate {
  id: string
  courseId: string
  courseSlug: string
  courseTitle: string
  learnerName: string
  instructorName: string
  issuedAt: string
  /** Code a third party types into the public verification page. */
  verificationCode: string
  /** Hours of instruction the certificate attests to. */
  creditHours?: number
  finalScore?: number
  downloadUrl?: string
}

export type VerificationStatus = 'valid' | 'not-found' | 'revoked'

export interface CertificateVerification {
  status: VerificationStatus
  certificate?: Certificate
  checkedAt: string
}

export interface AuthActionResult {
  /** Always true on success. Errors reject with an ApiError instead. */
  ok: true
  message: string
}

export interface LearnerProfile {
  id: string
  firstName: string
  lastName: string
  email: string
  headline?: string
  avatarUrl?: string
  bio?: string
  location?: string
  skills: string[]
  interests: string[]
  /** Opted in to the public portfolio at /portfolio/:id. Off by default. */
  portfolioPublic: boolean
  /** Always includes 'learner'. Granted server-side only; the API enforces them. */
  roles: Role[]
}

/** Every account is a learner; expert and admin are granted on top. */
export type Role = 'learner' | 'expert' | 'admin'

/**
 * `PATCH /me` body. Send only what changed: omitted fields keep their stored
 * value, `''` clears headline, bio or location, and `[]` clears a list.
 */
export interface UpdateLearnerProfileInput {
  firstName?: string
  lastName?: string
  headline?: string
  bio?: string
  location?: string
  /** Up to 20, each 1 to 50 characters, unique ignoring case. */
  skills?: string[]
  interests?: string[]
  portfolioPublic?: boolean
}

/** Server-side limits for profile skills, mirrored for instant feedback. */
export const SKILL_LIMITS = { maxCount: 20, maxLength: 50 } as const

/** A certificate as shown publicly: enough to recognise and verify it, no score. */
export interface PortfolioCertificate {
  courseTitle: string
  courseSlug: string
  issuedAt: string
  verificationCode: string
  creditHours?: number
}

/** `GET /portfolios/:learnerId`. Never includes email or other account details. */
export interface LearnerPortfolio {
  id: string
  firstName: string
  lastName: string
  headline?: string
  bio?: string
  location?: string
  avatarUrl?: string
  skills: string[]
  interests: string[]
  projects: LearnerProject[]
  certificates: PortfolioCertificate[]
}

export interface LearnerProject {
  id: string
  title: string
  description: string
  technologies: string[]
  projectUrl?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export interface LearnerProjectInput {
  title: string
  description: string
  technologies: string[]
  projectUrl?: string
  completedAt?: string
}

/* Expert applications ------------------------------------------------------ */

export type ExpertApplicationStatus =
  | 'submitted'
  | 'changes_requested'
  | 'approved'
  | 'rejected'
  | 'withdrawn'
  | 'expired'

export type ExpertFileKind = 'cv' | 'id'

export interface ExpertApplicationFile {
  id: string
  kind: ExpertFileKind
  fileName: string
  contentType: string
  sizeBytes: number
  uploadedAt: string
}

export interface ExpertApplication {
  id: string
  status: ExpertApplicationStatus
  bio: string
  expertise: string[]
  links: string[]
  submittedAt: string
  decidedAt?: string
  /** Rejection reason, requested changes, or an optional approval message. */
  decisionNote?: string
  closedAt?: string
  /** While changes are requested: when the application expires if not resubmitted. */
  changesDueAt?: string
  /** Files still held. Deleted files are not listed. */
  files: ExpertApplicationFile[]
}

export interface MyExpertApplication {
  application: ExpertApplication | null
  isExpert: boolean
  canApply: boolean
  /** After a rejection: the earliest time a new application is accepted. */
  reapplyAfter?: string
}

export interface ExpertApplicationInput {
  bio: string
  expertise: string[]
  links: string[]
  consent: true
  cvFileId: string
  idFileId: string
}

/** Omit a file ID to keep the file already on the application. */
export type ExpertResubmissionInput = Omit<ExpertApplicationInput, 'cvFileId' | 'idFileId'> & {
  cvFileId?: string
  idFileId?: string
}

export interface ExpertApplicant {
  id: string
  name: string
  email: string
  headline?: string
  avatarUrl?: string
}

export interface AdminExpertApplicationSummary {
  id: string
  status: ExpertApplicationStatus
  applicant: ExpertApplicant
  expertise: string[]
  submittedAt: string
  decidedAt?: string
}

export interface AdminExpertFile extends ExpertApplicationFile {
  /** False once the stored document has been deleted under the retention rules. */
  available: boolean
  deletedAt?: string
  viewCount: number
}

export interface AdminExpertApplication extends Omit<ExpertApplication, 'files'> {
  applicant: ExpertApplicant
  decidedBy?: { id: string; name: string }
  /** Permanent record that identity was checked, kept after the ID file is deleted. */
  idVerifiedAt?: string
  idVerifiedBy?: { id: string; name: string }
  files: AdminExpertFile[]
  /** False when the application is not waiting for a decision, or the viewer is the applicant. */
  canDecide: boolean
}

export type ExpertDecision = 'approve' | 'reject' | 'request_changes'

export interface FileLink {
  url: string
  expiresAt: string
}

/** Mirrors the API rules so most mistakes are caught before sending. */
export const EXPERT_LIMITS = {
  bioMaxLength: 1000,
  maxExpertise: 5,
  expertiseMaxLength: 50,
  maxLinks: 5,
  noteMaxLength: 2000,
  maxFileBytes: 10 * 1024 * 1024,
} as const

/* Course authoring ---------------------------------------------------------- */

export type DraftLessonType = 'video' | 'reading'

/**
 * A course as an expert writes it. Drafts may be incomplete; the full rules
 * apply on submission. Items keep their `id` once saved, so an approved edit
 * updates existing lessons (and learners' progress on them) in place.
 */
export interface DraftLesson {
  id?: string
  title: string
  type: DraftLessonType
  durationMinutes: number
  /** Video lessons: an unlisted YouTube link. */
  youtubeUrl?: string
  /** Reading lessons: the text. Video lessons: optional notes under the video. */
  body: string
}

export interface DraftModule {
  id?: string
  title: string
  lessons: DraftLesson[]
}

export interface DraftOption {
  label: string
  isCorrect: boolean
}

export interface DraftQuestion {
  id?: string
  prompt: string
  options: DraftOption[]
}

export interface DraftAssessment {
  title: string
  passMark: number
  durationMinutes: number
  maxAttempts: number
  questions: DraftQuestion[]
}

export interface CourseDraftContent {
  title: string
  summary: string
  about: string
  category?: string
  level: CourseLevel
  thumbnailMediaId?: string
  heroMediaId?: string
  outcomes: string[]
  faqs: CourseFaq[]
  modules: DraftModule[]
  assessment: DraftAssessment
  /** The expert's suggestion. The admin confirms or changes it on approval. */
  suggestedProgrammeId?: string
}

export type CourseDraftStatus = 'editing' | 'submitted' | 'changes_requested'

export interface CourseMedia {
  id: string
  url: string
  contentType: string
  sizeBytes: number
  uploadedAt: string
}

export interface CourseDraft {
  status: CourseDraftStatus
  content: CourseDraftContent
  updatedAt: string
  submittedAt?: string
  /** While changes are requested: the admin's note. */
  reviewNote?: string
  reviewedAt?: string
}

export interface AuthoredCourseSummary {
  id: string
  slug: string
  title: string
  published: boolean
  publishedAt?: string
  draftStatus?: CourseDraftStatus
  updatedAt: string
  /** Set when an admin took the course down. */
  takedown?: CourseTakedownKind
}

export interface AuthoredCourse {
  id: string
  slug: string
  published: boolean
  publishedAt?: string
  /** The working copy, if one exists. */
  draft: CourseDraft | null
  /** What learners see now, for a published course. */
  live: CourseDraftContent | null
  /** Images used by the draft or the live course. */
  media: CourseMedia[]
  /** The draft exists and is not waiting for review. */
  canEdit: boolean
  /** Only a course that has never been published can be deleted. */
  canDelete: boolean
  /** Set when an admin took the course down. The reason stays with the UOP team. */
  takedown?: CourseTakedownKind
}

export type CourseSubmissionStatus = 'pending' | 'approved' | 'changes_requested'

export interface ProgrammeRef {
  id: string
  title: string
  academyId: string
  academyName: string
}

export interface CoursePerson {
  id: string
  name: string
  email: string
}

export interface AdminCourseSubmissionSummary {
  id: string
  courseId: string
  title: string
  author: CoursePerson | null
  isUpdate: boolean
  status: CourseSubmissionStatus
  submittedAt: string
  decidedAt?: string
}

export interface AdminCourseSubmission extends AdminCourseSubmissionSummary {
  content: CourseDraftContent
  /** For an edit: the live course it would replace. */
  live: CourseDraftContent | null
  media: CourseMedia[]
  suggestedProgramme?: ProgrammeRef
  currentProgramme?: ProgrammeRef
  decidedBy?: { id: string; name: string }
  note?: string
  canDecide: boolean
}

export type CourseDecision = 'approve' | 'request_changes'

/**
 * An admin takedown of a published course. Nothing is deleted.
 * hidden: off the catalogue and closed to new learners; enrolled learners keep access.
 * access_removed: enrolled learners are blocked too and emailed once; progress and certificates stay.
 */
export type CourseTakedownKind = 'hidden' | 'access_removed'

export type CourseListStatus = 'live' | CourseTakedownKind

/** A published course as admins manage it. */
export interface AdminCourse {
  id: string
  slug: string
  title: string
  publishedAt: string
  /** Who wrote it; null for courses the UOP team manages. */
  owner: CoursePerson | null
  instructorName: string | null
  /** Learners with an active enrolment. */
  enrolledCount: number
  takedown?: { kind: CourseTakedownKind; reason: string; at: string; by?: { id: string; name: string } }
}

/** Mirrors the API's course rules (`src/courses/course-rules.ts`). */
export const COURSE_LIMITS = {
  titleMaxLength: 120,
  titleMinLength: 3,
  summaryMaxLength: 200,
  aboutMaxLength: 5000,
  categoryMaxLength: 60,
  maxOutcomes: 10,
  outcomeMaxLength: 200,
  maxFaqs: 15,
  faqQuestionMaxLength: 200,
  faqAnswerMaxLength: 1000,
  maxModules: 30,
  maxLessonsPerModule: 50,
  lessonBodyMaxLength: 20000,
  lessonMaxMinutes: 600,
  youtubeUrlMaxLength: 300,
  passMark: { min: 50, max: 100 },
  assessmentMinutes: { min: 5, max: 180 },
  attempts: { min: 1, max: 5 },
  questions: { min: 5, max: 50 },
  options: { min: 2, max: 6 },
  promptMaxLength: 500,
  optionMaxLength: 200,
  noteMaxLength: 2000,
  imageMaxBytes: 2 * 1024 * 1024,
} as const

/* Marketplace ---------------------------------------------------------------- */

export type ListingKind = 'job' | 'gig' | 'scholarship' | 'expert_service'
export type WorkMode = 'remote' | 'on_site' | 'hybrid'
/** A published listing past its closing date reads as closed. */
export type ListingStatus = 'draft' | 'published' | 'closed'
export type MarketplaceApplicationStatus =
  | 'submitted'
  | 'shortlisted'
  | 'not_selected'
  | 'accepted'
  | 'withdrawn'

export interface ListingExpert {
  id: string
  name: string
  title: string
  avatarUrl?: string
}

/** `GET /marketplace/listings`. `pay` is display text only: UOP takes no payment. */
export interface ListingSummary {
  id: string
  kind: ListingKind
  title: string
  organisation: string
  summary: string
  location?: string
  workMode: WorkMode
  pay?: string
  /** Last day to apply, YYYY-MM-DD (Lagos). */
  closesOn?: string
  publishedAt: string
  /** False once closed by hand or past the closing date. */
  open: boolean
  expert?: ListingExpert
}

export interface ListingDetail extends ListingSummary {
  /** The lesson text format. Render with `LessonText`, never as HTML. */
  description: string
  /** Signed-in viewers only: their application to this listing. */
  myApplication?: { id: string; status: MarketplaceApplicationStatus; appliedAt: string }
}

export interface MyMarketplaceApplication {
  id: string
  status: MarketplaceApplicationStatus
  note: string
  appliedAt: string
  /** The latest message from the UOP team. */
  statusNote?: string
  statusChangedAt?: string
  /** Gone once deleted under the retention rules. */
  cv?: { fileName: string; sizeBytes: number }
  canWithdraw: boolean
  listing: Pick<ListingSummary, 'id' | 'kind' | 'title' | 'organisation' | 'open' | 'closesOn'>
}

export interface AdminListing extends ListingSummary {
  description: string
  status: ListingStatus
  createdAt: string
  updatedAt: string
  closedAt?: string
  applicationCounts: Record<MarketplaceApplicationStatus, number>
  /** Only drafts can be deleted. */
  canDelete: boolean
}

/** The whole listing as an admin writes it. Empty optional text clears it. */
export interface ListingInput {
  kind: ListingKind
  title: string
  organisation: string
  summary: string
  description: string
  location?: string | null
  workMode: WorkMode
  pay?: string | null
  closesOn?: string | null
  /** Expert services only. */
  expertId?: string | null
}

/** The applicant's profile as it was when they applied. */
export interface ApplicantSnapshot {
  id: string
  firstName: string
  lastName: string
  email: string
  headline?: string
  location?: string
  bio?: string
  skills: string[]
}

export interface AdminMarketplaceApplication {
  id: string
  listingId: string
  status: MarketplaceApplicationStatus
  note: string
  appliedAt: string
  applicant: ApplicantSnapshot
  /** The portfolio at /portfolio/:id is switched on now. */
  portfolioPublic: boolean
  statusNote?: string
  statusChangedAt?: string
  statusChangedBy?: { id: string; name: string }
  cv?: { fileName: string; sizeBytes: number; available: boolean; deletedAt?: string; viewCount: number }
  /** Statuses an admin can move it to now. Empty once final. */
  nextStatuses: MarketplaceApplicationStatus[]
}

/** Mirrors `src/marketplace/marketplace-rules.ts` in the API. */
export const MARKETPLACE_LIMITS = {
  titleMinLength: 3,
  titleMaxLength: 120,
  organisationMaxLength: 120,
  summaryMaxLength: 300,
  descriptionMaxLength: 10_000,
  locationMaxLength: 120,
  payMaxLength: 120,
  noteMaxLength: 2000,
  cvMaxBytes: 10 * 1024 * 1024,
} as const

/* Learner-expert connections ---------------------------------------------------- */

export type ConnectionStatus = 'pending' | 'accepted' | 'declined' | 'cancelled' | 'removed'

/** An approved expert in the public directory. `id` is their instructor profile. */
export interface ExpertSummary {
  id: string
  name: string
  title: string
  avatarUrl?: string
  /** Published courses they lead. */
  courseCount: number
}

/**
 * Where the signed-in viewer stands with an expert.
 * none: may ask to connect. pending, connected: open request or connection.
 * declined: may ask again from `canRequestFrom`. self: their own profile.
 * expert: the viewer is an expert, and experts do not connect with each other.
 */
export interface ExpertConnectionState {
  state: 'none' | 'pending' | 'connected' | 'declined' | 'self' | 'expert'
  connectionId?: string
  canRequestFrom?: string
}

export interface ExpertProfile extends ExpertSummary {
  bio: string
  courses: CourseSummary[]
  /** Signed-in viewers only. */
  viewer?: ExpertConnectionState
}

/** A request or connection, as the learner sees it. */
export interface MyConnection {
  id: string
  status: ConnectionStatus
  note?: string
  requestedAt: string
  respondedAt?: string
  /** After a decline: when the learner may ask this expert again. */
  canRequestFrom?: string
  /** `profileAvailable` is false once the person is no longer an expert. */
  expert: { id: string; name: string; title: string; avatarUrl?: string; profileAvailable: boolean }
}

/** A request or connection, as the expert sees it. No contact details. */
export interface ExpertConnection {
  id: string
  status: ConnectionStatus
  note?: string
  requestedAt: string
  respondedAt?: string
  /** `portfolioId` is set only while the learner's portfolio is public. */
  learner: { name: string; headline?: string; avatarUrl?: string; portfolioId?: string }
}

/** Mirrors `src/connections/connection-rules.ts` in the API. */
export const CONNECTION_LIMITS = {
  noteMaxLength: 500,
  reRequestAfterDays: 30,
  maxPendingRequests: 20,
} as const
