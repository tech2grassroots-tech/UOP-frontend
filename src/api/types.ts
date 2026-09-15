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

export interface CourseSummary {
  id: string
  slug: string
  title: string
  summary: string
  thumbnailUrl?: string
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  durationMinutes: number
  lessonCount: number
  instructorName: string
  isBestseller?: boolean
}

export interface Lesson {
  id: string
  title: string
  durationMinutes: number
  type: 'video' | 'reading' | 'quiz'
  isComplete: boolean
}

export interface Module {
  id: string
  title: string
  lessons: Lesson[]
}

export interface CourseDetail extends CourseSummary {
  outcomes: string[]
  modules: Module[]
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
  title: string
  passMark: number
  durationMinutes: number
  questions: QuizQuestion[]
}

export interface AssessmentResult {
  assessmentId: string
  score: number
  passMark: number
  passed: boolean
  attempt: number
  submittedAt: string
}

export interface Certificate {
  id: string
  courseId: string
  courseTitle: string
  learnerName: string
  issuedAt: string
  verificationCode: string
  downloadUrl?: string
}

export interface LearnerProfile {
  id: string
  firstName: string
  lastName: string
  email: string
  headline?: string
  avatarUrl?: string
}
