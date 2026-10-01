import type { UopClient } from './client'
import type {
  Academy,
  Assessment,
  AssessmentResult,
  BankTransferDetails,
  AuthActionResult,
  Certificate,
  CertificateVerification,
  CourseDetail,
  CoursePlayer,
  CourseSummary,
  Enrollment,
  LearnerProfile,
  LessonDetail,
  Module,
  OrderSummary,
  Paginated,
  PaymentMethod,
  Programme,
  PromoCodeResult,
  QuestionOutcome,
  UssdBankCode,
} from './types'

/** Simulates network latency so loading states are visible in development. */
const delay = <T,>(value: T, ms = 400): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms))

const ngn = (amount: number) => ({ amount, currency: 'NGN' as const })

const profile: LearnerProfile = {
  id: 'usr_1',
  firstName: 'Amara',
  lastName: 'Diallo',
  email: 'amara.diallo@example.com',
  headline: 'Product design learner',
}

const academies: Academy[] = [
  {
    id: 'acd_design',
    name: 'Academy of Design',
    slug: 'design',
    description: 'Product, UX and visual design for high-growth markets.',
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
    slug: 'ux-strategy-for-african-products',
    title: 'UX Strategy for African Products',
    summary:
      'Master user-centric design methodologies tailored for high-growth tech ecosystems across the African continent.',
    thumbnailUrl: '/courses/ux-strategy.jpg',
    level: 'Intermediate',
    durationMinutes: 1_200,
    lessonCount: 22,
    instructorName: 'Dr. Chinua Achebe',
    isBestseller: true,
    rating: 4.8,
    ratingCount: 2_145,
    price: ngn(45_000),
    originalPrice: ngn(60_000),
  },
  {
    id: 'crs_2',
    slug: 'ai-literacy-and-prompt-engineering',
    title: 'AI Literacy & Prompt Engineering',
    summary: 'Work confidently with AI tools in any industry role.',
    thumbnailUrl: '/courses/ai-literacy.jpg',
    level: 'Beginner',
    durationMinutes: 480,
    lessonCount: 14,
    instructorName: 'Emeka Okafor',
    rating: 4.7,
    ratingCount: 811,
    price: ngn(38_000),
  },
  {
    id: 'crs_3',
    slug: 'digital-marketing-and-growth',
    title: 'Digital Marketing & Growth',
    summary: 'Drive measurable growth for African businesses using data.',
    thumbnailUrl: '/courses/digital-marketing.jpg',
    level: 'Intermediate',
    durationMinutes: 600,
    lessonCount: 18,
    instructorName: 'Fatima Al-Hassan',
    rating: 4.9,
    ratingCount: 1_302,
    price: ngn(42_000),
  },
  {
    id: 'crs_4',
    slug: 'data-science-for-african-markets',
    title: 'Data Science for African Markets',
    summary: 'Turn messy local data into decisions leadership can act on.',
    thumbnailUrl: '/courses/data-science.jpg',
    level: 'Advanced',
    durationMinutes: 900,
    lessonCount: 26,
    instructorName: 'Chidi Eze',
    rating: 4.8,
    ratingCount: 640,
    price: ngn(55_000),
  },
]

const modules: Module[] = [
  {
    id: 'mod_1',
    title: 'Contextualizing UX in Africa',
    lessons: [
      { id: 'les_1', title: 'Why local context changes the brief', durationMinutes: 18, type: 'video', isComplete: false },
      { id: 'les_2', title: 'Infrastructure realities', durationMinutes: 22, type: 'reading', isComplete: false },
      { id: 'les_3', title: 'Mapping the Next Billion Users', durationMinutes: 45, type: 'video', isComplete: false },
      { id: 'les_4', title: 'Checkpoint', durationMinutes: 50, type: 'quiz', isComplete: false },
    ],
  },
  {
    id: 'mod_2',
    title: 'Research Methods for Emerging Markets',
    lessons: [
      { id: 'les_5', title: 'Recruiting participants on a budget', durationMinutes: 32, type: 'video', isComplete: false },
      { id: 'les_6', title: 'Interviewing across languages', durationMinutes: 38, type: 'video', isComplete: false },
      { id: 'les_7', title: 'Diary studies without smartphones', durationMinutes: 40, type: 'reading', isComplete: false },
      { id: 'les_8', title: 'Synthesis workshops', durationMinutes: 35, type: 'video', isComplete: false },
      { id: 'les_9', title: 'Reporting to non-designers', durationMinutes: 30, type: 'reading', isComplete: false },
      { id: 'les_10', title: 'Checkpoint', durationMinutes: 45, type: 'quiz', isComplete: false },
    ],
  },
  {
    id: 'mod_3',
    title: 'Designing for Connectivity Constraints',
    lessons: [
      { id: 'les_11', title: 'Budgeting bytes', durationMinutes: 28, type: 'video', isComplete: false },
      { id: 'les_12', title: 'Offline-first patterns', durationMinutes: 42, type: 'video', isComplete: false },
      { id: 'les_13', title: 'Perceived performance', durationMinutes: 30, type: 'reading', isComplete: false },
      { id: 'les_14', title: 'Designing for low-end devices', durationMinutes: 25, type: 'video', isComplete: false },
      { id: 'les_15', title: 'Checkpoint', durationMinutes: 45, type: 'quiz', isComplete: false },
    ],
  },
]

/** Lesson ids in course order, used for prev/next and progress. */
const lessonOrder = modules.flatMap((module) => module.lessons.map((lesson) => lesson.id))

const lessonBodies: Record<string, string> = {
  les_1:
    'In this lesson we explore the critical balance between what users want and what the business needs. You will learn how to identify the overlapping areas where real strategy lives, and how to use simple frameworks to align stakeholder expectations with what research actually found.',
  les_2:
    'Connectivity, device cost and data pricing shape what people can actually use. We walk through the constraints that matter and how to turn each one into a concrete design decision rather than a caveat in a slide deck.',
  les_3:
    'The Next Billion Users are not a single audience. This lesson maps the segments, their contexts and the assumptions that most product teams get wrong on the first pass.',
  les_4: 'A short checkpoint on everything covered in this module.',
  les_5:
    'Recruiting is where most field research quietly fails. We cover screening, incentives that do not distort your sample, and how to find participants when there is no panel to buy.',
}

const lessonResources: Record<string, LessonDetail['resources']> = {
  les_1: [
    { id: 'r1', label: 'Lesson slides', sizeLabel: 'PDF, 2.4 MB', url: '#' },
    { id: 'r2', label: 'Strategy canvas template', sizeLabel: 'FIG', url: '#' },
  ],
  les_2: [{ id: 'r3', label: 'Constraint checklist', sizeLabel: 'PDF, 480 KB', url: '#' }],
}

/** Mutable so completing a lesson in a dev session sticks until reload. */
const completedLessons = new Set<string>(['les_1'])

const courseDetail: CourseDetail = {
  ...courses[0],
  category: 'Design',
  heroImageUrl: '/courses/ux-strategy-hero.jpg',
  about:
    'The African tech ecosystem presents unique challenges and opportunities for product designers. This comprehensive course bridges the gap between traditional UX methodologies and the realities of designing for the Next Billion Users. You will learn how to balance connectivity constraints with premium aesthetics, conduct culturally resonant user research, and build strategies that drive adoption in diverse markets.',
  outcomes: [
    'Adapt global UX frameworks for local African contexts and cultural nuances.',
    'Design for low-bandwidth environments without compromising visual quality.',
    'Conduct effective generative research in diverse emerging markets.',
    'Develop robust product strategies aligned with high-growth SaaS business goals.',
  ],
  includes: [
    '20 hours of on-demand video',
    '15 downloadable resources & templates',
    'Certificate of completion',
    'Access to alumni mentor network',
    'Lifetime access',
  ],
  instructor: {
    id: 'ins_1',
    name: 'Dr. Chinua Achebe',
    title: 'Lead Product Designer',
    bio: 'Dr. Achebe is a leading voice in African digital product design, having spearheaded UX strategies for top pan-African fintech and commerce platforms over the last decade.',
    avatarUrl: '/instructors/chinua-achebe.jpg',
  },
  modules,
  reviews: [
    {
      id: 'rev_1',
      author: 'Kwame Mensah',
      rating: 5,
      body: 'The connectivity module alone paid for the course. I shipped an offline-first flow the week after finishing it.',
      createdAt: '2026-07-02T09:00:00Z',
    },
    {
      id: 'rev_2',
      author: 'Ngozi Eze',
      rating: 5,
      body: 'Research methods that actually work when your participants are not in a usability lab.',
      createdAt: '2026-06-18T09:00:00Z',
    },
    {
      id: 'rev_3',
      author: 'Tunde Adesanya',
      rating: 4,
      body: 'Strong strategy content. I would have liked one more worked example in the final module.',
      createdAt: '2026-05-30T09:00:00Z',
    },
  ],
  faqs: [
    {
      question: 'Do I need a technical background to start?',
      answer:
        'No. The course assumes you can use a browser and a design tool. Everything else is taught from first principles.',
    },
    {
      question: 'How much time should I set aside each week?',
      answer: 'Most learners finish comfortably at four to six hours a week over eight weeks.',
    },
    {
      question: 'Is the certificate recognised by employers?',
      answer:
        'The certificate is issued by University of Purpose and carries a verification code any employer can check.',
    },
    {
      question: 'Can I get a refund?',
      answer: 'Yes. Every enrollment carries a 30-day money-back guarantee, no questions asked.',
    },
  ],
  discountEndsLabel: 'Discount ends in 2 days',
  guaranteeLabel: '30-Day Money-Back Guarantee',
}

const enrollments: Enrollment[] = [
  {
    courseId: 'crs_1',
    status: 'in-progress',
    progress: 0,
    lastLessonId: 'les_1',
    enrolledAt: '2026-09-02T09:00:00Z',
  },
]

const certificates: Certificate[] = [
  {
    id: 'cert_1',
    courseId: 'crs_2',
    courseSlug: 'ai-literacy-and-prompt-engineering',
    courseTitle: 'AI Literacy & Prompt Engineering',
    learnerName: 'Amara Diallo',
    instructorName: 'Emeka Okafor',
    issuedAt: '2026-07-30T12:00:00Z',
    verificationCode: 'UOP-4F2A-91BD',
    creditHours: 8,
    finalScore: 92,
  },
  {
    id: 'cert_2',
    courseId: 'crs_3',
    courseSlug: 'digital-marketing-and-growth',
    courseTitle: 'Digital Marketing & Growth',
    learnerName: 'Amara Diallo',
    instructorName: 'Fatima Al-Hassan',
    issuedAt: '2026-05-14T12:00:00Z',
    verificationCode: 'UOP-7C13-20EA',
    creditHours: 10,
    finalScore: 84,
  },
]

const ANSWER_KEY: Record<string, string> = {
  q1: 'b',
  q2: 'a',
  q3: 'c',
  q4: 'b',
  q5: 'd',
  q6: 'a',
}

/** Mutable so retries in a dev session behave like real attempts. */
let attemptsUsed = 0

const assessment: Assessment = {
  id: 'asm_1',
  courseId: 'crs_1',
  courseSlug: 'ux-strategy-for-african-products',
  courseTitle: 'UX Strategy for African Products',
  title: 'Final assessment',
  passMark: 70,
  durationMinutes: 20,
  maxAttempts: 3,
  attemptsUsed: 0,
  questions: [
    {
      id: 'q1',
      prompt: 'What is the first thing to validate when adapting a global design system to a new market?',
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
    {
      id: 'q3',
      prompt: 'A flow must survive a dropped connection halfway through. What do you design first?',
      options: [
        { id: 'a', label: 'A louder error toast' },
        { id: 'b', label: 'A retry button' },
        { id: 'c', label: 'Local state that can be resumed' },
        { id: 'd', label: 'A shorter form' },
      ],
    },
    {
      id: 'q4',
      prompt: 'What is the clearest signal that a research finding is worth acting on?',
      options: [
        { id: 'a', label: 'It confirms what the team already believed' },
        { id: 'b', label: 'It appears across participants who share nothing else' },
        { id: 'c', label: 'The loudest stakeholder agrees with it' },
        { id: 'd', label: 'It came from the largest sample' },
      ],
    },
    {
      id: 'q5',
      prompt: 'Which trade-off is most defensible on a low-end device?',
      options: [
        { id: 'a', label: 'Dropping the accessible focus ring' },
        { id: 'b', label: 'Dropping form validation' },
        { id: 'c', label: 'Dropping the empty state' },
        { id: 'd', label: 'Dropping a decorative animation' },
      ],
    },
    {
      id: 'q6',
      prompt: 'You have one week of research budget. What do you spend it on?',
      options: [
        { id: 'a', label: 'Talking to people who abandoned the product' },
        { id: 'b', label: 'A larger satisfaction survey' },
        { id: 'c', label: 'A competitor teardown' },
        { id: 'd', label: 'A second round of internal reviews' },
      ],
    },
  ],
}

const paymentMethods: PaymentMethod[] = [
  { id: 'card', label: 'Debit / Credit Card', description: 'Visa, Mastercard, Verve' },
  { id: 'bank-transfer', label: 'Bank Transfer', description: 'Direct from any Nigerian bank' },
  { id: 'ussd', label: 'USSD', description: '*737#, *919#, and more' },
]

const ussdCodes: UssdBankCode[] = [
  { bank: 'GTBank', code: '*737*58*45000#' },
  { bank: 'Zenith', code: '*966*45000#' },
  { bank: 'First Bank', code: '*894*45000#' },
]

const bankTransfer: BankTransferDetails = {
  bankName: 'Providus Bank',
  accountName: 'University of Purpose Ltd',
  accountNumber: '9903471182',
  reference: 'UOP-UXS-4471',
}

function summaryFor(course: CourseSummary, discountAmount: number): OrderSummary {
  const original = course.originalPrice?.amount ?? course.price.amount
  return {
    course: {
      id: course.id,
      slug: course.slug,
      title: course.title,
      instructorName: course.instructorName,
      thumbnailUrl: course.thumbnailUrl,
    },
    originalPrice: ngn(original),
    discount: ngn(discountAmount),
    total: ngn(original - discountAmount),
    discountEndsLabel: courseDetail.discountEndsLabel,
    guaranteeLabel: courseDetail.guaranteeLabel,
  }
}

const notFound = (what: string) => Promise.reject({ status: 404, message: `${what} not found` })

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

  getCourse: (slug) =>
    slug === courseDetail.slug ? delay(courseDetail) : notFound('Course'),

  listEnrollments: () => delay(enrollments),

  listInProgress: () =>
    delay(
      enrollments
        .filter((enrollment) => enrollment.status === 'in-progress')
        .flatMap((enrollment) => {
          const course = courses.find((item) => item.id === enrollment.courseId)
          return course ? [{ course, enrollment }] : []
        }),
    ),

  listRecommended: () => delay(courses.slice(1, 4)),

  getCoursePlayer: (courseSlug) => {
    if (courseSlug !== courseDetail.slug) return notFound('Course')

    const playerModules = modules.map((module) => ({
      id: module.id,
      title: module.title,
      lessons: module.lessons.map((lesson, index) => {
        const position = lessonOrder.indexOf(lesson.id)
        const previousId = lessonOrder[position - 1]
        return {
          ...lesson,
          order: index + 1,
          isComplete: completedLessons.has(lesson.id),
          // Open the first lesson, and anything whose predecessor is done.
          isLocked: position > 0 && !completedLessons.has(previousId),
        }
      }),
    }))

    const completedCount = lessonOrder.filter((id) => completedLessons.has(id)).length
    const currentLessonId =
      lessonOrder.find((id) => !completedLessons.has(id)) ?? lessonOrder[lessonOrder.length - 1]

    return delay({
      courseId: courseDetail.id,
      courseSlug: courseDetail.slug,
      courseTitle: courseDetail.title,
      modules: playerModules,
      progress: Math.round((completedCount / lessonOrder.length) * 100),
      lessonCount: lessonOrder.length,
      completedCount,
      currentLessonId,
    } satisfies CoursePlayer)
  },

  getLesson: (courseSlug, lessonId) => {
    if (courseSlug !== courseDetail.slug) return notFound('Course')
    const module = modules.find((item) =>
      item.lessons.some((lesson) => lesson.id === lessonId),
    )
    const lesson = module?.lessons.find((item) => item.id === lessonId)
    if (!module || !lesson) return notFound('Lesson')

    const position = lessonOrder.indexOf(lesson.id)

    return delay({
      ...lesson,
      isComplete: completedLessons.has(lesson.id),
      order: module.lessons.findIndex((item) => item.id === lesson.id) + 1,
      isLocked: position > 0 && !completedLessons.has(lessonOrder[position - 1]),
      moduleId: module.id,
      moduleTitle: module.title,
      courseSlug: courseDetail.slug,
      courseTitle: courseDetail.title,
      indexInCourse: position + 1,
      lessonCount: lessonOrder.length,
      posterUrl: courseDetail.heroImageUrl,
      body: lessonBodies[lesson.id] ?? lessonBodies.les_1,
      resources: lessonResources[lesson.id] ?? [],
      previousLessonId: lessonOrder[position - 1],
      nextLessonId: lessonOrder[position + 1],
    } satisfies LessonDetail)
  },

  enroll: (courseId) =>
    delay({
      courseId,
      status: 'in-progress',
      progress: 0,
      enrolledAt: new Date().toISOString(),
    } satisfies Enrollment),

  completeLesson: (courseId, lessonId) => {
    completedLessons.add(lessonId)
    const existing = enrollments.find((item) => item.courseId === courseId)
    const completedCount = lessonOrder.filter((id) => completedLessons.has(id)).length
    return delay({
      courseId,
      status: completedCount === lessonOrder.length ? 'completed' : 'in-progress',
      progress: Math.round((completedCount / lessonOrder.length) * 100),
      enrolledAt: existing?.enrolledAt ?? new Date().toISOString(),
    } satisfies Enrollment)
  },

  getAssessment: (courseSlug) =>
    courseSlug === assessment.courseSlug
      ? delay({ ...assessment, attemptsUsed })
      : notFound('Assessment'),

  submitAssessment: (assessmentId, answers) => {
    attemptsUsed = Math.min(assessment.maxAttempts, attemptsUsed + 1)

    const questionCount = assessment.questions.length
    const correctCount = assessment.questions.filter(
      (question) => answers[question.id] === ANSWER_KEY[question.id],
    ).length
    const score = Math.round((correctCount / questionCount) * 100)
    const passed = score >= assessment.passMark
    const exhausted = attemptsUsed >= assessment.maxAttempts

    const outcomes: QuestionOutcome[] = assessment.questions.map((question) => ({
      questionId: question.id,
      prompt: question.prompt,
      selectedOptionId: answers[question.id],
      correctOptionId: ANSWER_KEY[question.id],
      isCorrect: answers[question.id] === ANSWER_KEY[question.id],
    }))

    return delay(
      {
        assessmentId,
        score,
        passMark: assessment.passMark,
        passed,
        attempt: attemptsUsed,
        maxAttempts: assessment.maxAttempts,
        submittedAt: new Date().toISOString(),
        correctCount,
        questionCount,
        outcomes: passed || exhausted ? outcomes : undefined,
        certificateId: passed ? 'cert_1' : undefined,
      } satisfies AssessmentResult,
      900,
    )
  },

  listCertificates: () => delay(certificates),

  getCertificate: (id) => {
    const found = certificates.find((item) => item.id === id)
    return found ? delay(found) : notFound('Certificate')
  },

  verifyCertificate: (code) => {
    const found = certificates.find(
      (item) => item.verificationCode.toUpperCase() === code.trim().toUpperCase(),
    )
    return delay(
      {
        status: found ? 'valid' : 'not-found',
        certificate: found,
        checkedAt: new Date().toISOString(),
      } satisfies CertificateVerification,
      700,
    )
  },

  /* Password and account ------------------------------------------------- */

  requestPasswordReset: (email) =>
    delay(
      {
        ok: true,
        message: `If an account exists for ${email}, a reset link is on its way.`,
      } satisfies AuthActionResult,
      800,
    ),

  resetPassword: (token) =>
    token
      ? delay({ ok: true, message: 'Your password has been changed.' } satisfies AuthActionResult, 800)
      : Promise.reject({ status: 400, message: 'That reset link is invalid or has expired.' }),

  verifyEmail: (token) =>
    token === 'expired'
      ? Promise.reject({ status: 410, message: 'That verification link has expired.' })
      : delay({ ok: true, message: 'Your email address is confirmed.' } satisfies AuthActionResult, 900),

  resendVerificationEmail: (email) =>
    delay(
      { ok: true, message: `A new link is on its way to ${email}.` } satisfies AuthActionResult,
      800,
    ),

  /* Checkout ------------------------------------------------------------- */

  getOrderSummary: (slug) => {
    const course = courses.find((item) => item.slug === slug)
    return course ? delay(summaryFor(course, 15_000)) : notFound('Course')
  },

  listPaymentMethods: () => delay(paymentMethods, 200),

  getBankTransferDetails: () => delay(bankTransfer),

  getUssdCodes: () => delay(ussdCodes),

  applyPromoCode: (slug, code) => {
    const course = courses.find((item) => item.slug === slug)
    if (!course) return notFound('Course')
    if (code.trim().toUpperCase() !== 'UOP10') {
      return delay({ valid: false, message: 'That promo code is not recognised.' }, 600)
    }
    const original = course.originalPrice?.amount ?? course.price.amount
    return delay(
      {
        valid: true,
        message: 'Promo code applied.',
        summary: summaryFor(course, 15_000 + Math.round(original * 0.1)),
      } satisfies PromoCodeResult,
      600,
    )
  },

  completeEnrollment: (slug) => {
    const course = courses.find((item) => item.slug === slug)
    if (!course) return notFound('Course')
    return delay(
      {
        courseId: course.id,
        status: 'in-progress',
        progress: 0,
        enrolledAt: new Date().toISOString(),
      } satisfies Enrollment,
      900,
    )
  },
}
