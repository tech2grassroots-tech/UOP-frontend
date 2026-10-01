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
}
