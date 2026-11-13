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
  Module,
  Paginated,
  Programme,
} from './types'

/** Simulates network latency so loading states are visible in development. */
const delay = <T,>(value: T, ms = 400): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms))

const profile: LearnerProfile = {
  id: 'usr_1',
  firstName: 'Sarah',
  lastName: 'Jenkins',
  email: 'sarah.jenkins@example.com',
  headline: 'Product design learner',
}

const academies: Academy[] = [
  {
    id: 'acd_design',
    name: 'Academy of Design',
    slug: 'design',
    description: 'Product, UX and visual design for African markets.',
    programmeCount: 4,
  },
  {
    id: 'acd_tech',
    name: 'Academy of Technology',
    slug: 'technology',
    description: 'Software engineering, data and cloud.',
    programmeCount: 6,
  },
]

const programmes: Programme[] = [
  {
    id: 'prg_ux',
    academyId: 'acd_design',
    title: 'UX Design Professional',
    summary: 'Research, wireframing and usability testing end to end.',
    courseCount: 5,
    durationMinutes: 1_800,
  },
  {
    id: 'prg_frontend',
    academyId: 'acd_tech',
    title: 'Frontend Engineering',
    summary: 'Modern React, accessibility and performance.',
    courseCount: 7,
    durationMinutes: 2_400,
  },
]

const courses: CourseSummary[] = [
  {
    id: 'crs_1',
    slug: 'design-for-african-markets',
    title: 'Designing for African Markets',
    summary: 'Adapt global UX frameworks for local contexts and cultural nuances.',
    level: 'Intermediate',
    durationMinutes: 320,
    lessonCount: 18,
    instructorName: 'Amara Okafor',
    isBestseller: true,
  },
  {
    id: 'crs_2',
    slug: 'foundations-of-ux-research',
    title: 'Foundations of UX Research',
    summary: 'Plan, run and synthesise research that changes product decisions.',
    level: 'Beginner',
    durationMinutes: 240,
    lessonCount: 14,
    instructorName: 'Tunde Bello',
  },
  {
    id: 'crs_3',
    slug: 'react-for-product-teams',
    title: 'React for Product Teams',
    summary: 'Build accessible, API-driven interfaces with modern React.',
    level: 'Advanced',
    durationMinutes: 480,
    lessonCount: 26,
    instructorName: 'Ngozi Eze',
  },
]

const modules: Module[] = [
  {
    id: 'mod_1',
    title: 'Module 1 - Context and constraints',
    lessons: [
      { id: 'les_1', title: 'Why local context changes the brief', durationMinutes: 12, type: 'video', isComplete: true },
      { id: 'les_2', title: 'Infrastructure realities', durationMinutes: 9, type: 'reading', isComplete: true },
      { id: 'les_3', title: 'Checkpoint', durationMinutes: 5, type: 'quiz', isComplete: false },
    ],
  },
  {
    id: 'mod_2',
    title: 'Module 2 - Research in the field',
    lessons: [
      { id: 'les_4', title: 'Recruiting participants', durationMinutes: 14, type: 'video', isComplete: false },
      { id: 'les_5', title: 'Interviewing across languages', durationMinutes: 16, type: 'video', isComplete: false },
    ],
  },
]

const enrollments: Enrollment[] = [
  { courseId: 'crs_1', status: 'in-progress', progress: 40, lastLessonId: 'les_3', enrolledAt: '2026-08-02T09:00:00Z' },
  { courseId: 'crs_2', status: 'completed', progress: 100, enrolledAt: '2026-06-18T09:00:00Z' },
]

const certificates: Certificate[] = [
  {
    id: 'cert_1',
    courseId: 'crs_2',
    courseTitle: 'Foundations of UX Research',
    learnerName: 'Sarah Jenkins',
    issuedAt: '2026-07-30T12:00:00Z',
    verificationCode: 'UOP-4F2A-91BD',
  },
]

const assessment: Assessment = {
  id: 'asm_1',
  courseId: 'crs_1',
  title: 'Designing for African Markets - Final assessment',
  passMark: 70,
  durationMinutes: 20,
  questions: [
    {
      id: 'q1',
      prompt: 'What is the first thing to validate when adapting a global design system locally?',
      options: [
        { id: 'a', label: 'Brand colours' },
        { id: 'b', label: 'Network and device constraints' },
        { id: 'c', label: 'Animation timing' },
        { id: 'd', label: 'Icon style' },
      ],
    },
    {
      id: 'q2',
      prompt: 'Which research method best surfaces unstated cultural expectations?',
      options: [
        { id: 'a', label: 'Contextual inquiry' },
        { id: 'b', label: 'A/B testing' },
        { id: 'c', label: 'Heatmaps' },
        { id: 'd', label: 'Funnel analysis' },
      ],
    },
  ],
}

export const mockClient: UopClient = {
  getProfile: () => delay(profile),

  listAcademies: () => delay(academies),

  listProgrammes: (academyId) =>
    delay(programmes.filter((programme) => programme.academyId === academyId)),

  listCourses: ({ search = '', page = 1, pageSize = 12 } = {}) => {
    const filtered = courses.filter((course) =>
      course.title.toLowerCase().includes(search.toLowerCase()),
    )
    const result: Paginated<CourseSummary> = {
      items: filtered.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      total: filtered.length,
    }
    return delay(result)
  },

  getCourse: (slug) => {
    const course = courses.find((item) => item.slug === slug)
    if (!course) return Promise.reject({ status: 404, message: 'Course not found' })
    const detail: CourseDetail = {
      ...course,
      outcomes: [
        'Adapt global UX frameworks to local contexts',
        'Run field research with limited budgets',
        'Ship interfaces that survive poor connectivity',
      ],
      modules,
    }
    return delay(detail)
  },

  listEnrollments: () => delay(enrollments),

  enroll: (courseId) =>
    delay({
      courseId,
      status: 'in-progress',
      progress: 0,
      enrolledAt: new Date().toISOString(),
    } satisfies Enrollment),

  completeLesson: (courseId) => {
    const existing = enrollments.find((item) => item.courseId === courseId)
    return delay({
      courseId,
      status: 'in-progress',
      progress: Math.min(100, (existing?.progress ?? 0) + 10),
      enrolledAt: existing?.enrolledAt ?? new Date().toISOString(),
    } satisfies Enrollment)
  },

  getAssessment: () => delay(assessment),

  submitAssessment: (assessmentId, answers) => {
    const correct = { q1: 'b', q2: 'a' } as Record<string, string>
    const scored = Object.entries(correct).filter(([id, value]) => answers[id] === value).length
    const score = Math.round((scored / Object.keys(correct).length) * 100)
    return delay({
      assessmentId,
      score,
      passMark: assessment.passMark,
      passed: score >= assessment.passMark,
      attempt: 1,
      submittedAt: new Date().toISOString(),
    } satisfies AssessmentResult)
  },

  listCertificates: () => delay(certificates),

  verifyCertificate: (code) =>
    delay(certificates.find((item) => item.verificationCode === code) ?? null),
}
