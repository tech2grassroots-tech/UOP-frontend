import type {
  Academy,
  Assessment,
  AssessmentResult,
  Certificate,
  CourseDetail,
  CourseSummary,
  Enrollment,
  LearnerProfile,
  Paginated,
  Programme,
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
  enroll(courseId: string): Promise<Enrollment>
  completeLesson(courseId: string, lessonId: string): Promise<Enrollment>
  getAssessment(courseId: string): Promise<Assessment>
  submitAssessment(
    assessmentId: string,
    answers: Record<string, string>,
  ): Promise<AssessmentResult>
  listCertificates(): Promise<Certificate[]>
  verifyCertificate(code: string): Promise<Certificate | null>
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
