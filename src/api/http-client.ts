import { http } from '@/lib/http'
import type { UopClient } from './client'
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

  enroll: (courseId) =>
    http.post<Enrollment>('/me/enrollments', { courseId }).then((r) => r.data),

  completeLesson: (courseId, lessonId) =>
    http
      .post<Enrollment>(`/me/enrollments/${courseId}/lessons/${lessonId}/complete`)
      .then((r) => r.data),

  getAssessment: (courseId) =>
    http.get<Assessment>(`/courses/${courseId}/assessment`).then((r) => r.data),

  submitAssessment: (assessmentId, answers) =>
    http
      .post<AssessmentResult>(`/assessments/${assessmentId}/submissions`, { answers })
      .then((r) => r.data),

  listCertificates: () => http.get<Certificate[]>('/me/certificates').then((r) => r.data),

  verifyCertificate: (code) =>
    http
      .get<Certificate>(`/certificates/verify/${code}`)
      .then((r) => r.data)
      .catch(() => null),
}
