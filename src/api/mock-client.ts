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
  LearnerProject,
  LearnerPortfolio,
  AdminExpertApplication,
  ExpertApplication,
  ExpertApplicationFile,
  MyExpertApplication,
  AdminCourse,
  AdminCourseSubmission,
  AuthoredCourse,
  CourseDraft,
  CourseDraftContent,
  CourseMedia,
  CourseSubmissionStatus,
  AdminListing,
  AdminMarketplaceApplication,
  ListingExpert,
  ListingInput,
  ListingStatus,
  ListingSummary,
  MarketplaceApplicationStatus,
  MyMarketplaceApplication,
  ConnectionStatus,
  ExpertConnection,
  ExpertConnectionState,
  ExpertProfile,
  ExpertSummary,
  MyConnection,
} from './types'
import { CONNECTION_LIMITS } from './types'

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
  bio: 'I am a creative learner interested in building useful digital products.',
  location: 'Lagos, Nigeria',
  skills: ['UI/UX Design', 'Figma', 'Research'],
  interests: ['Technology', 'Product Design', 'Entrepreneurship'],
  portfolioPublic: false,
  roles: ['learner'],
}
let projects: LearnerProject[] = []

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

/** Programme membership, in programme order. */
const programmeCourses: Record<string, string[]> = {
  prg_ux: ['crs_1', 'crs_2'],
  prg_frontend: ['crs_3', 'crs_4'],
}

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
    hasProfile: true,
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
  passed: false,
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

/* Expert applications: one applicant (the mock learner) and the mock admin. */
let expertApplication: ExpertApplication | null = null
const expertFiles = new Map<string, ExpertApplicationFile>()

function myExpertApplication(): MyExpertApplication {
  const isExpert = profile.roles.includes('expert')
  const open = expertApplication && ['submitted', 'changes_requested'].includes(expertApplication.status)
  return {
    application: expertApplication && { ...expertApplication, files: [...expertApplication.files] },
    isExpert,
    canApply: !isExpert && !open,
  }
}

function adminView(application: ExpertApplication): AdminExpertApplication {
  return {
    ...application,
    applicant: {
      id: profile.id,
      name: `${profile.firstName} ${profile.lastName}`,
      email: profile.email,
      headline: profile.headline,
    },
    files: application.files.map((file) => ({ ...file, available: true, viewCount: 0 })),
    canDecide: application.status === 'submitted',
  }
}

/*
 * Course authoring: the mock learner's own courses, reviewed by the mock admin.
 * Simpler than the API (it checks only the main submission rules), but the
 * shapes and states are the same.
 */
interface MockCourse {
  id: string
  slug: string
  publishedAt?: string
  draft: CourseDraft | null
  live: CourseDraftContent | null
  media: CourseMedia[]
}
interface MockSubmission {
  id: string
  courseId: string
  isUpdate: boolean
  status: CourseSubmissionStatus
  content: CourseDraftContent
  submittedAt: string
  decidedAt?: string
  note?: string
  programmeId?: string
}
const myCourses = new Map<string, MockCourse>()
const courseSubmissions: MockSubmission[] = []
/** Admin takedowns, by course ID. */
const courseTakedowns = new Map<string, NonNullable<AdminCourse['takedown']>>()

const withIds = (content: CourseDraftContent): CourseDraftContent => ({
  ...structuredClone(content),
  modules: content.modules.map((module) => ({
    ...module,
    id: module.id ?? crypto.randomUUID(),
    lessons: module.lessons.map((lesson) => ({ ...lesson, id: lesson.id ?? crypto.randomUUID() })),
  })),
  assessment: {
    ...content.assessment,
    questions: content.assessment.questions.map((question) => ({ ...question, id: question.id ?? crypto.randomUUID() })),
  },
})

function authored(course: MockCourse): AuthoredCourse {
  return {
    id: course.id,
    slug: course.slug,
    published: Boolean(course.publishedAt),
    publishedAt: course.publishedAt,
    draft: course.draft && structuredClone(course.draft),
    live: course.live && structuredClone(course.live),
    media: [...course.media],
    canEdit: Boolean(course.draft) && course.draft?.status !== 'submitted',
    canDelete: !course.publishedAt,
    takedown: courseTakedowns.get(course.id)?.kind,
  }
}

function submissionView(submission: MockSubmission): AdminCourseSubmission {
  const course = myCourses.get(submission.courseId)
  const programme = programmes.find((item) => item.id === (submission.programmeId ?? submission.content.suggestedProgrammeId))
  const ref = programme && {
    id: programme.id,
    title: programme.title,
    academyId: programme.academyId,
    academyName: academies.find((academy) => academy.id === programme.academyId)?.name ?? '',
  }
  return {
    id: submission.id,
    courseId: submission.courseId,
    title: submission.content.title,
    author: { id: profile.id, name: `${profile.firstName} ${profile.lastName}`, email: profile.email },
    isUpdate: submission.isUpdate,
    status: submission.status,
    submittedAt: submission.submittedAt,
    decidedAt: submission.decidedAt,
    content: structuredClone(submission.content),
    live: submission.isUpdate && submission.status === 'pending' && course?.live ? structuredClone(course.live) : null,
    media: course ? [...course.media] : [],
    suggestedProgramme: ref,
    currentProgramme: submission.status === 'approved' ? ref : undefined,
    note: submission.note,
    // The mock admin did not write the course.
    canDecide: submission.status === 'pending',
  }
}

/** The main submission rules, keyed by field path like the API. */
function submissionErrors(content: CourseDraftContent): Record<string, string> {
  const errors: Record<string, string> = {}
  if (content.title.trim().length < 3) errors.title = 'Give the course a title.'
  if (!content.summary.trim()) errors.summary = 'Write a one-line summary.'
  if (!content.about.trim()) errors.about = 'Describe the course.'
  if (!content.outcomes.some((outcome) => outcome.trim())) errors.outcomes = 'Add at least one thing learners will be able to do.'
  if (!content.modules.length) errors.modules = 'Add at least one module.'
  content.modules.forEach((module, moduleIndex) => {
    if (!module.title.trim()) errors[`modules.${moduleIndex}.title`] = 'Give the module a title.'
    if (!module.lessons.length) errors[`modules.${moduleIndex}.lessons`] = 'Add at least one lesson to this module.'
    module.lessons.forEach((lesson, lessonIndex) => {
      const path = `modules.${moduleIndex}.lessons.${lessonIndex}`
      if (!lesson.title.trim()) errors[`${path}.title`] = 'Give the lesson a title.'
      if (lesson.durationMinutes < 1) errors[`${path}.durationMinutes`] = 'Enter roughly how many minutes the lesson takes.'
      if (lesson.type === 'video' && !lesson.youtubeUrl) errors[`${path}.youtubeUrl`] = 'Add the YouTube link for this video.'
      if (lesson.type === 'reading' && !lesson.body.trim()) errors[`${path}.body`] = 'Write the lesson text.'
    })
  })
  if (content.assessment.questions.length < 5) errors['assessment.questions'] = 'Add at least 5 questions.'
  content.assessment.questions.forEach((question, index) => {
    if (!question.prompt.trim()) errors[`assessment.questions.${index}.prompt`] = 'Write the question.'
    if (question.options.filter((option) => option.isCorrect).length !== 1) {
      errors[`assessment.questions.${index}.options`] = 'Mark exactly one answer as correct.'
    }
  })
  return errors
}

const courseConflict = (message: string) => Promise.reject({ status: 409, message })

/* Marketplace ------------------------------------------------------------------ */

interface MockListing extends Omit<AdminListing, 'open' | 'applicationCounts' | 'canDelete'> {
  stored: ListingStatus
  closesAt?: string
}

interface MockMarketApplication extends Omit<AdminMarketplaceApplication, 'nextStatuses' | 'portfolioPublic'> {
  cvRetired?: boolean
}

const daysFromNow = (days: number) => new Date(Date.now() + days * 86_400_000)
const lagosDay = (date: Date) => new Date(date.getTime() + 3_600_000).toISOString().slice(0, 10)
const closingAt = (day: string) => new Date(`${day}T23:59:59.999+01:00`).toISOString()

const listings = new Map<string, MockListing>()
for (const seed of [
  {
    kind: 'job' as const,
    title: 'Junior Product Designer',
    organisation: 'Paystack Studio',
    summary: 'Design flows for merchants across Africa with a small, senior team.',
    workMode: 'hybrid' as const,
    location: 'Lagos',
    pay: 'NGN 450,000 a month',
    closesOn: lagosDay(daysFromNow(21)),
  },
  {
    kind: 'gig' as const,
    title: 'Landing page refresh',
    organisation: 'Kora Foods',
    summary: 'A two-week project to redesign a product landing page.',
    workMode: 'remote' as const,
    pay: 'NGN 300,000 fixed',
  },
  {
    kind: 'scholarship' as const,
    title: 'Women in Data scholarship',
    organisation: 'UOP Foundation',
    summary: 'Full tuition for the data analytics programme, plus mentoring.',
    workMode: 'remote' as const,
    closesOn: lagosDay(daysFromNow(10)),
  },
]) {
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  listings.set(id, {
    id,
    ...seed,
    description:
      '## About the opportunity\nYou will work with a friendly team.\n\n## What we look for\n- Curiosity\n- A portfolio of recent work\n\nRead more at [our site](https://example.com).',
    status: 'published',
    stored: 'published',
    publishedAt: now,
    createdAt: now,
    updatedAt: now,
    ...(seed.closesOn ? { closesAt: closingAt(seed.closesOn) } : {}),
  })
}
const marketApplications: MockMarketApplication[] = []

const ADMIN_NEXT: Record<MarketplaceApplicationStatus, MarketplaceApplicationStatus[]> = {
  submitted: ['shortlisted', 'not_selected', 'accepted'],
  shortlisted: ['not_selected', 'accepted'],
  not_selected: [],
  accepted: [],
  withdrawn: [],
}

const listingIsOpen = (listing: MockListing) =>
  listing.stored === 'published' && (!listing.closesAt || new Date(listing.closesAt) > new Date())

function adminListing(listing: MockListing): AdminListing {
  const { stored, closesAt, ...rest } = listing
  const open = listingIsOpen(listing)
  const pastDate = stored === 'published' && !open
  const counts = { submitted: 0, shortlisted: 0, not_selected: 0, accepted: 0, withdrawn: 0 }
  for (const application of marketApplications) {
    if (application.listingId === listing.id) counts[application.status] += 1
  }
  return {
    ...rest,
    status: pastDate ? 'closed' : stored,
    ...(pastDate ? { closedAt: closesAt } : {}),
    open,
    applicationCounts: counts,
    canDelete: stored === 'draft',
  }
}

function listingSummary(listing: MockListing): ListingSummary {
  const { description: _description, status: _status, createdAt: _created, updatedAt: _updated, closedAt: _closed,
    applicationCounts: _counts, canDelete: _canDelete, ...summary } = adminListing(listing)
  return summary
}

function myMarketApplication(application: MockMarketApplication): MyMarketplaceApplication {
  const listing = listingSummary(listings.get(application.listingId)!)
  return {
    id: application.id,
    status: application.status,
    note: application.note,
    appliedAt: application.appliedAt,
    ...(application.statusNote ? { statusNote: application.statusNote } : {}),
    ...(application.statusChangedAt ? { statusChangedAt: application.statusChangedAt } : {}),
    ...(application.cv && !application.cvRetired
      ? { cv: { fileName: application.cv.fileName, sizeBytes: application.cv.sizeBytes } }
      : {}),
    canWithdraw: ['submitted', 'shortlisted'].includes(application.status),
    listing: {
      id: listing.id,
      kind: listing.kind,
      title: listing.title,
      organisation: listing.organisation,
      open: listing.open,
      ...(listing.closesOn ? { closesOn: listing.closesOn } : {}),
    },
  }
}

const adminMarketApplication = (application: MockMarketApplication): AdminMarketplaceApplication => {
  const { cvRetired: _retired, ...rest } = application
  return { ...rest, portfolioPublic: profile.portfolioPublic, nextStatuses: ADMIN_NEXT[application.status] }
}

function listingProblems(input: ListingInput): Record<string, string> {
  const errors: Record<string, string> = {}
  if (input.title.trim().length < 3) errors.title = 'Use at least 3 characters.'
  if (!input.organisation.trim()) errors.organisation = 'Name the organisation.'
  if (!input.summary.trim()) errors.summary = 'Write a short summary.'
  if (!input.description.trim()) errors.description = 'Describe the opportunity.'
  if (input.closesOn && input.closesOn < lagosDay(new Date())) errors.closesOn = 'Choose today or a later date.'
  if (input.expertId && input.kind !== 'expert_service') errors.expertId = 'Only expert services can name an expert.'
  return errors
}

const MOCK_EXPERT: ListingExpert = { id: 'ins_mock', name: 'Ifeoma Okafor', title: 'Senior product designer' }

function storeListing(id: string, input: ListingInput, base?: MockListing): MockListing {
  const now = new Date().toISOString()
  const { location, pay, closesOn, expertId, ...required } = input
  return {
    id,
    ...required,
    ...(location ? { location } : {}),
    ...(pay ? { pay } : {}),
    ...(closesOn ? { closesOn, closesAt: closingAt(closesOn) } : {}),
    ...(expertId ? { expert: MOCK_EXPERT } : {}),
    status: base?.stored ?? 'draft',
    stored: base?.stored ?? 'draft',
    publishedAt: base?.publishedAt ?? now,
    createdAt: base?.createdAt ?? now,
    updatedAt: now,
    ...(base?.closedAt ? { closedAt: base.closedAt } : {}),
  }
}

/* Learner-expert connections ---------------------------------------------- */

/** Approved experts. `ins_1` leads the sample course, so its course page links here. */
const mockExperts: Array<Omit<ExpertProfile, 'viewer' | 'courseCount'>> = [
  {
    id: 'ins_1',
    name: 'Dr. Chinua Achebe',
    title: 'Lead Product Designer',
    avatarUrl: '/instructors/chinua-achebe.jpg',
    bio: 'Dr. Achebe is a leading voice in African digital product design, having spearheaded UX strategies for top pan-African fintech and commerce platforms over the last decade.',
    courses: courses.filter((course) => course.id === 'crs_1'),
  },
  {
    id: 'ins_2',
    name: 'Emeka Okafor',
    title: 'AI product lead',
    bio: 'Emeka helps teams put AI tools to work safely.\n\nHe mentors early-career product people across West Africa.',
    courses: courses.filter((course) => course.id === 'crs_2'),
  },
  {
    ...MOCK_EXPERT,
    bio: 'Ifeoma reviews portfolios and runs design critiques for new designers.',
    courses: [],
  },
]

interface MockConnection {
  id: string
  expertId: string
  status: ConnectionStatus
  note?: string
  requestedAt: string
  respondedAt?: string
}
/** The signed-in learner's requests, newest first. One declined request is seeded. */
const myConnections: MockConnection[] = [
  {
    id: 'con_seed',
    expertId: 'ins_2',
    status: 'declined',
    note: 'I would value your view on my AI course project.',
    requestedAt: daysFromNow(-6).toISOString(),
    respondedAt: daysFromNow(-5).toISOString(),
  },
]
/** Requests other learners sent to the signed-in user, shown when the mock profile has the expert role. */
const incomingConnections: ExpertConnection[] = [
  {
    id: 'inc_1',
    status: 'pending',
    note: 'I am moving from graphic design into product design and would love to learn from your work.',
    requestedAt: daysFromNow(-1).toISOString(),
    learner: { name: 'Tunde Bakare', headline: 'Graphic designer', portfolioId: 'usr_tunde' },
  },
  {
    id: 'inc_2',
    status: 'pending',
    requestedAt: daysFromNow(-2).toISOString(),
    learner: { name: 'Zainab Musa' },
  },
  {
    id: 'inc_3',
    status: 'accepted',
    requestedAt: daysFromNow(-20).toISOString(),
    respondedAt: daysFromNow(-19).toISOString(),
    learner: { name: 'Kofi Mensah', headline: 'Front-end learner' },
  },
]

const reRequestFrom = (connection: MockConnection) =>
  connection.status === 'declined' && connection.respondedAt
    ? new Date(new Date(connection.respondedAt).getTime() + CONNECTION_LIMITS.reRequestAfterDays * 86_400_000)
    : null

function expertSummary(expert: (typeof mockExperts)[number]): ExpertSummary {
  return { id: expert.id, name: expert.name, title: expert.title, avatarUrl: expert.avatarUrl, courseCount: expert.courses.length }
}

function myConnection(connection: MockConnection): MyConnection {
  const expert = mockExperts.find((item) => item.id === connection.expertId)!
  const again = reRequestFrom(connection)
  return {
    id: connection.id,
    status: connection.status,
    note: connection.note,
    requestedAt: connection.requestedAt,
    respondedAt: connection.respondedAt,
    ...(again && again > new Date() ? { canRequestFrom: again.toISOString() } : {}),
    expert: { id: expert.id, name: expert.name, title: expert.title, avatarUrl: expert.avatarUrl, profileAvailable: true },
  }
}

function viewerState(expertId: string): ExpertConnectionState {
  if (profile.roles.includes('expert')) return { state: 'expert' }
  const open = myConnections.find(
    (item) => item.expertId === expertId && (item.status === 'pending' || item.status === 'accepted'),
  )
  if (open) return { state: open.status === 'pending' ? 'pending' : 'connected', connectionId: open.id }
  const waits = myConnections
    .filter((item) => item.expertId === expertId)
    .map(reRequestFrom)
    .filter((date): date is Date => Boolean(date && date > new Date()))
  if (waits.length) return { state: 'declined', canRequestFrom: waits[0].toISOString() }
  return { state: 'none' }
}

export const mockClient: UopClient = {
  listMyCourses: () =>
    delay(
      [...myCourses.values()].map((course) => ({
        id: course.id,
        slug: course.slug,
        title: (course.publishedAt ? course.live?.title : course.draft?.content.title) ?? 'Untitled course',
        published: Boolean(course.publishedAt),
        publishedAt: course.publishedAt,
        draftStatus: course.draft?.status,
        takedown: courseTakedowns.get(course.id)?.kind,
        updatedAt: course.draft?.updatedAt ?? course.publishedAt ?? new Date().toISOString(),
      })),
    ),

  createCourse: (title) => {
    const course: MockCourse = {
      id: crypto.randomUUID(),
      slug: `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(16).slice(2, 8)}`,
      draft: {
        status: 'editing',
        updatedAt: new Date().toISOString(),
        content: {
          title,
          summary: '',
          about: '',
          level: 'Beginner',
          outcomes: [],
          faqs: [],
          modules: [],
          assessment: { title: 'Final assessment', passMark: 70, durationMinutes: 30, maxAttempts: 3, questions: [] },
        },
      },
      live: null,
      media: [],
    }
    myCourses.set(course.id, course)
    return delay(authored(course))
  },

  getMyCourse: (id) => {
    const course = myCourses.get(id)
    return course ? delay(authored(course)) : notFound('Course')
  },

  saveCourseDraft: (id, content) => {
    const course = myCourses.get(id)
    if (!course) return notFound('Course')
    if (!course.draft || course.draft.status === 'submitted') return courseConflict('This course cannot be changed now.')
    course.draft = { ...course.draft, content: withIds(content), updatedAt: new Date().toISOString() }
    return delay(authored(course))
  },

  startCourseEdit: (id) => {
    const course = myCourses.get(id)
    if (!course?.live) return notFound('Course')
    if (course.draft) return courseConflict('You are already editing this course.')
    course.draft = { status: 'editing', content: structuredClone(course.live), updatedAt: new Date().toISOString() }
    return delay(authored(course))
  },

  discardCourseDraft: (id) => {
    const course = myCourses.get(id)
    if (!course?.publishedAt || !course.draft || course.draft.status === 'submitted') {
      return courseConflict('These changes cannot be discarded now.')
    }
    course.draft = null
    return delay(authored(course))
  },

  submitCourse: (id) => {
    const course = myCourses.get(id)
    if (!course?.draft || course.draft.status === 'submitted') return courseConflict('This course cannot be submitted now.')
    const errors = submissionErrors(course.draft.content)
    if (Object.keys(errors).length) {
      return Promise.reject({ status: 400, message: 'Your course is not ready to submit yet.', fieldErrors: errors })
    }
    const submittedAt = new Date().toISOString()
    course.draft = { ...course.draft, status: 'submitted', submittedAt, reviewNote: undefined }
    courseSubmissions.push({
      id: crypto.randomUUID(),
      courseId: id,
      isUpdate: Boolean(course.publishedAt),
      status: 'pending',
      content: structuredClone(course.draft.content),
      submittedAt,
    })
    return delay(authored(course))
  },

  deleteCourse: (id) => {
    const course = myCourses.get(id)
    if (!course) return notFound('Course')
    if (course.publishedAt) return courseConflict('Published courses cannot be deleted.')
    myCourses.delete(id)
    return delay(undefined)
  },

  uploadCourseImage: (id, file) => {
    const course = myCourses.get(id)
    if (!course) return notFound('Course')
    const media: CourseMedia = {
      id: crypto.randomUUID(),
      url: URL.createObjectURL(file),
      contentType: file.type,
      sizeBytes: file.size,
      uploadedAt: new Date().toISOString(),
    }
    course.media.push(media)
    return delay(media)
  },

  listCourseSubmissions: ({ status, page = 1 }) => {
    const items = courseSubmissions.filter((submission) => !status || submission.status === status).map(submissionView)
    return delay({ items, page, pageSize: 20, total: items.length })
  },

  getCourseSubmission: (id) => {
    const submission = courseSubmissions.find((item) => item.id === id)
    return submission ? delay(submissionView(submission)) : notFound('Submission')
  },

  decideCourseSubmission: (id, { decision, note, programmeId }) => {
    const submission = courseSubmissions.find((item) => item.id === id)
    const course = submission && myCourses.get(submission.courseId)
    if (!submission || !course || submission.status !== 'pending') {
      return courseConflict('This submission is not waiting for a decision.')
    }
    submission.decidedAt = new Date().toISOString()
    submission.note = note
    if (decision === 'request_changes') {
      submission.status = 'changes_requested'
      course.draft = course.draft && { ...course.draft, status: 'changes_requested', reviewNote: note, reviewedAt: submission.decidedAt }
    } else {
      submission.status = 'approved'
      submission.programmeId = programmeId ?? undefined
      course.live = structuredClone(submission.content)
      course.publishedAt ??= submission.decidedAt
      course.draft = null
    }
    return delay(submissionView(submission))
  },

  listAdminCourses: ({ status, search = '', page = 1 }) => {
    const pageSize = 20
    const author = `${profile.firstName} ${profile.lastName}`
    const all: AdminCourse[] = [
      ...courses.map((course) => ({
        id: course.id,
        slug: course.slug,
        title: course.title,
        publishedAt: '2026-01-15T09:00:00.000Z',
        owner: null,
        instructorName: course.instructorName,
        enrolledCount: enrollments.filter((enrollment) => enrollment.courseId === course.id).length,
      })),
      ...[...myCourses.values()]
        .filter((course) => course.publishedAt && course.live)
        .map((course) => ({
          id: course.id,
          slug: course.slug,
          title: course.live!.title,
          publishedAt: course.publishedAt!,
          owner: { id: profile.id, name: author, email: profile.email },
          instructorName: author,
          enrolledCount: 0,
        })),
    ].map((course) => {
      const takedown = courseTakedowns.get(course.id)
      return takedown ? { ...course, takedown: { ...takedown } } : course
    })
    const matching = all.filter(
      (course) =>
        course.title.toLowerCase().includes(search.trim().toLowerCase()) &&
        (!status || (status === 'live' ? !course.takedown : course.takedown?.kind === status)),
    )
    return delay({ items: matching.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: matching.length })
  },

  takeDownCourse: async (id, { kind, reason }) => {
    if (!reason.trim()) {
      return Promise.reject({
        status: 400,
        message: 'Some fields need attention.',
        fieldErrors: { reason: 'Give a reason for the record.' },
      })
    }
    const previous = courseTakedowns.get(id)
    courseTakedowns.set(id, {
      kind,
      reason: reason.trim(),
      at: previous?.at ?? new Date().toISOString(),
      by: { id: profile.id, name: `${profile.firstName} ${profile.lastName}` },
    })
    const { items } = await mockClient.listAdminCourses({})
    const course = items.find((item) => item.id === id)
    return course ? delay(course) : notFound('Course')
  },

  restoreCourse: async (id) => {
    if (!courseTakedowns.delete(id)) {
      return Promise.reject({ status: 409, message: 'This course is not taken down.' })
    }
    const { items } = await mockClient.listAdminCourses({})
    const course = items.find((item) => item.id === id)
    return course ? delay(course) : notFound('Course')
  },

  listListings: ({ kind, workMode, search = '', page = 1 }) => {
    const pageSize = 12
    const term = search.trim().toLowerCase()
    const matching = [...listings.values()]
      .filter(listingIsOpen)
      .filter((listing) => (!kind || listing.kind === kind) && (!workMode || listing.workMode === workMode))
      .filter((listing) =>
        [listing.title, listing.organisation, listing.summary].some((text) => text.toLowerCase().includes(term)),
      )
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .map(listingSummary)
    return delay({ items: matching.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: matching.length })
  },

  getListing: (id) => {
    const listing = listings.get(id)
    if (!listing || listing.stored === 'draft') return notFound('Listing')
    const mine = marketApplications.find((application) => application.listingId === id)
    return delay({
      ...listingSummary(listing),
      description: listing.description,
      ...(mine ? { myApplication: { id: mine.id, status: mine.status, appliedAt: mine.appliedAt } } : {}),
    })
  },

  applyToListing: (id, { note, cv }) => {
    const listing = listings.get(id)
    if (!listing || listing.stored === 'draft') return notFound('Listing')
    if (marketApplications.some((application) => application.listingId === id)) {
      return Promise.reject({ status: 409, message: 'You have already applied for this listing.' })
    }
    if (!listingIsOpen(listing)) {
      return Promise.reject({ status: 409, message: 'This listing is closed and no longer accepts applications.' })
    }
    if (!note.trim()) {
      return Promise.reject({
        status: 400,
        message: 'Write a short note about why you are applying.',
        fieldErrors: { note: 'Write a short note about why you are applying.' },
      })
    }
    const application: MockMarketApplication = {
      id: crypto.randomUUID(),
      listingId: id,
      status: 'submitted',
      note: note.trim(),
      appliedAt: new Date().toISOString(),
      applicant: {
        id: profile.id,
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        ...(profile.headline ? { headline: profile.headline } : {}),
        ...(profile.location ? { location: profile.location } : {}),
        ...(profile.bio ? { bio: profile.bio } : {}),
        skills: [...profile.skills],
      },
      ...(cv ? { cv: { fileName: cv.name, sizeBytes: cv.size, available: true, viewCount: 0 } } : {}),
    }
    marketApplications.push(application)
    return delay(myMarketApplication(application))
  },

  listMyMarketplaceApplications: () =>
    delay([...marketApplications].reverse().map(myMarketApplication)),

  withdrawMarketplaceApplication: (id) => {
    const application = marketApplications.find((item) => item.id === id)
    if (!application) return notFound('Application')
    if (!['submitted', 'shortlisted'].includes(application.status)) {
      return Promise.reject({ status: 409, message: 'This application can no longer be withdrawn.' })
    }
    application.status = 'withdrawn'
    if (application.cv) {
      application.cvRetired = true
      application.cv = { ...application.cv, available: false, deletedAt: new Date().toISOString() }
    }
    return delay(myMarketApplication(application))
  },

  listAdminListings: ({ status, search = '', page = 1 }) => {
    const pageSize = 20
    const term = search.trim().toLowerCase()
    const matching = [...listings.values()]
      .map(adminListing)
      .filter((listing) => (!status || listing.status === status))
      .filter((listing) => [listing.title, listing.organisation].some((text) => text.toLowerCase().includes(term)))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    return delay({ items: matching.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: matching.length })
  },

  getAdminListing: (id) => {
    const listing = listings.get(id)
    return listing ? delay(adminListing(listing)) : notFound('Listing')
  },

  createListing: (input) => {
    const errors = listingProblems(input)
    if (Object.keys(errors).length) {
      return Promise.reject({ status: 400, message: Object.values(errors)[0], fieldErrors: errors })
    }
    const listing = storeListing(crypto.randomUUID(), input)
    listings.set(listing.id, listing)
    return delay(adminListing(listing))
  },

  updateListing: (id, input) => {
    const current = listings.get(id)
    if (!current) return notFound('Listing')
    if (adminListing(current).status === 'closed') return courseConflict('Closed listings cannot be edited.')
    const errors = listingProblems(input)
    if (Object.keys(errors).length) {
      return Promise.reject({ status: 400, message: Object.values(errors)[0], fieldErrors: errors })
    }
    const listing = storeListing(id, input, current)
    listings.set(id, listing)
    return delay(adminListing(listing))
  },

  publishListing: (id) => {
    const listing = listings.get(id)
    if (!listing) return notFound('Listing')
    if (listing.stored !== 'draft') return courseConflict('This listing is already published.')
    listing.stored = 'published'
    listing.publishedAt = new Date().toISOString()
    listing.updatedAt = listing.publishedAt
    return delay(adminListing(listing))
  },

  closeListing: (id) => {
    const listing = listings.get(id)
    if (!listing) return notFound('Listing')
    if (listing.stored === 'draft') return courseConflict('Drafts are not published. Delete the draft instead.')
    if (listing.stored === 'closed') return courseConflict('This listing is already closed.')
    listing.stored = 'closed'
    listing.closedAt = new Date().toISOString()
    listing.updatedAt = listing.closedAt
    return delay(adminListing(listing))
  },

  deleteListing: (id) => {
    const listing = listings.get(id)
    if (!listing) return notFound('Listing')
    if (listing.stored !== 'draft') return courseConflict('Published listings cannot be deleted. Close the listing instead.')
    listings.delete(id)
    return delay(undefined)
  },

  listListingExperts: () => delay([MOCK_EXPERT]),

  listListingApplications: (id, { status, page = 1 }) => {
    if (!listings.has(id)) return notFound('Listing')
    const matching = marketApplications
      .filter((application) => application.listingId === id && (!status || application.status === status))
      .map(adminMarketApplication)
    return delay({ items: matching.slice((page - 1) * 50, page * 50), page, pageSize: 50, total: matching.length })
  },

  setMarketplaceApplicationStatus: (id, { status, note }) => {
    const application = marketApplications.find((item) => item.id === id)
    if (!application) return notFound('Application')
    if (!ADMIN_NEXT[application.status].includes(status)) {
      return courseConflict(
        application.status === 'withdrawn'
          ? 'The applicant withdrew this application.'
          : 'This application cannot move to that status.',
      )
    }
    application.status = status
    application.statusNote = note
    application.statusChangedAt = new Date().toISOString()
    application.statusChangedBy = { id: profile.id, name: `${profile.firstName} ${profile.lastName}` }
    return delay(adminMarketApplication(application))
  },

  getMarketplaceCvLink: (id) => {
    const application = marketApplications.find((item) => item.id === id)
    if (!application?.cv) return notFound('CV')
    if (application.cvRetired) return Promise.reject({ status: 410, message: 'This CV has been deleted under the retention rules.' })
    application.cv = { ...application.cv, viewCount: application.cv.viewCount + 1 }
    return delay({ url: '#mock-file', expiresAt: new Date(Date.now() + 300_000).toISOString() })
  },

  listExperts: ({ search = '', page = 1 }) => {
    const term = search.trim().toLowerCase()
    const matching = mockExperts
      .filter((expert) => !term || `${expert.name} ${expert.title}`.toLowerCase().includes(term))
      .map(expertSummary)
    return delay({ items: matching.slice((page - 1) * 12, page * 12), page, pageSize: 12, total: matching.length })
  },

  getExpert: (id) => {
    const expert = mockExperts.find((item) => item.id === id)
    if (!expert) return notFound('Expert')
    return delay({ ...expert, courseCount: expert.courses.length, viewer: viewerState(id) })
  },

  requestConnection: (expertId, note) => {
    if (!mockExperts.some((item) => item.id === expertId)) return notFound('Expert')
    if (profile.roles.includes('expert')) {
      return Promise.reject({ status: 403, message: 'Experts cannot send connection requests. Connections are between learners and experts.' })
    }
    const state = viewerState(expertId)
    if (state.state === 'pending') return courseConflict('You have already asked to connect with this expert.')
    if (state.state === 'connected') return courseConflict('You are already connected with this expert.')
    if (state.state === 'declined') {
      const day = new Date(state.canRequestFrom!).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
      return courseConflict(`This expert declined your last request. You can ask again from ${day}.`)
    }
    if (myConnections.filter((item) => item.status === 'pending').length >= CONNECTION_LIMITS.maxPendingRequests) {
      return courseConflict(
        `You have ${CONNECTION_LIMITS.maxPendingRequests} requests waiting for an answer. Cancel one, or wait for a reply, before sending another.`,
      )
    }
    if (note && note.length > CONNECTION_LIMITS.noteMaxLength) {
      return Promise.reject({
        status: 400,
        message: 'Check the note.',
        fieldErrors: { note: `Use at most ${CONNECTION_LIMITS.noteMaxLength} characters.` },
      })
    }
    const connection: MockConnection = {
      id: `con_${Date.now()}`,
      expertId,
      status: 'pending',
      note: note?.trim() || undefined,
      requestedAt: new Date().toISOString(),
    }
    myConnections.unshift(connection)
    return delay(myConnection(connection))
  },

  listMyConnections: () => {
    const latest = new Map<string, MockConnection>()
    for (const connection of myConnections) if (!latest.has(connection.expertId)) latest.set(connection.expertId, connection)
    return delay(
      [...latest.values()]
        .filter((item) => item.status === 'pending' || item.status === 'accepted' || item.status === 'declined')
        .map(myConnection),
    )
  },

  cancelConnection: (id) => {
    const connection = myConnections.find((item) => item.id === id)
    if (!connection) return notFound('Connection')
    if (connection.status !== 'pending') return courseConflict('Only a request that is still waiting can be cancelled.')
    connection.status = 'cancelled'
    return delay(myConnection(connection))
  },

  removeConnection: (id) => {
    const connection = myConnections.find((item) => item.id === id)
    if (!connection) return notFound('Connection')
    if (connection.status !== 'accepted') return courseConflict('Only an accepted connection can be removed.')
    connection.status = 'removed'
    return delay(myConnection(connection))
  },

  listExpertConnections: ({ status, page = 1 }) => {
    const matching = incomingConnections.filter((item) => item.status === status)
    return delay({ items: matching.slice((page - 1) * 20, page * 20), page, pageSize: 20, total: matching.length })
  },

  respondToConnection: (id, decision) => {
    const connection = incomingConnections.find((item) => item.id === id)
    if (!connection) return notFound('Connection')
    if (connection.status !== 'pending') return courseConflict('This request has already been answered.')
    connection.status = decision === 'accept' ? 'accepted' : 'declined'
    connection.respondedAt = new Date().toISOString()
    return delay({ ...connection })
  },

  removeExpertConnection: (id) => {
    const connection = incomingConnections.find((item) => item.id === id)
    if (!connection) return notFound('Connection')
    if (connection.status !== 'accepted') return courseConflict('Only an accepted connection can be removed.')
    connection.status = 'removed'
    return delay({ ...connection })
  },

  getMyExpertApplication: () => delay(myExpertApplication()),

  uploadExpertFile: (kind, file) => {
    const stored: ExpertApplicationFile = {
      id: crypto.randomUUID(),
      kind,
      fileName: file.name,
      contentType: file.type || 'application/pdf',
      sizeBytes: file.size,
      uploadedAt: new Date().toISOString(),
    }
    expertFiles.set(stored.id, stored)
    return delay(stored)
  },

  submitExpertApplication: (input) => {
    if (!myExpertApplication().canApply) {
      return Promise.reject({ status: 409, message: 'You already have an open application.' })
    }
    const files = [expertFiles.get(input.cvFileId), expertFiles.get(input.idFileId)]
    if (files.some((file) => !file)) {
      return Promise.reject({ status: 400, message: 'Upload your files again.' })
    }
    expertApplication = {
      id: crypto.randomUUID(),
      status: 'submitted',
      bio: input.bio,
      expertise: [...input.expertise],
      links: [...input.links],
      submittedAt: new Date().toISOString(),
      files: files as ExpertApplicationFile[],
    }
    return delay(myExpertApplication())
  },

  resubmitExpertApplication: (input) => {
    if (expertApplication?.status !== 'changes_requested') {
      return Promise.reject({ status: 409, message: 'This application cannot be changed now.' })
    }
    const replaced = [input.cvFileId, input.idFileId].flatMap((id) => {
      const file = id ? expertFiles.get(id) : undefined
      return file ? [file] : []
    })
    expertApplication = {
      ...expertApplication,
      status: 'submitted',
      bio: input.bio,
      expertise: [...input.expertise],
      links: [...input.links],
      submittedAt: new Date().toISOString(),
      changesDueAt: undefined,
      files: [
        ...expertApplication.files.filter((file) => !replaced.some((next) => next.kind === file.kind)),
        ...replaced,
      ],
    }
    return delay(myExpertApplication())
  },

  withdrawExpertApplication: () => {
    if (!expertApplication || !['submitted', 'changes_requested'].includes(expertApplication.status)) {
      return Promise.reject({ status: 404, message: 'You have no open application to withdraw.' })
    }
    expertApplication = {
      ...expertApplication,
      status: 'withdrawn',
      closedAt: new Date().toISOString(),
      files: [],
    }
    return delay(myExpertApplication())
  },

  listExpertApplications: ({ status, page = 1 }) => {
    const items = expertApplication && (!status || expertApplication.status === status)
      ? [adminView(expertApplication)]
      : []
    return delay({
      items: items.map((item) => ({
        id: item.id,
        status: item.status,
        applicant: item.applicant,
        expertise: item.expertise,
        submittedAt: item.submittedAt,
        decidedAt: item.decidedAt,
      })),
      page,
      pageSize: 20,
      total: items.length,
    })
  },

  getExpertApplication: (id) =>
    expertApplication?.id === id ? delay(adminView(expertApplication)) : notFound('Application'),

  getExpertFileLink: (applicationId, fileId) =>
    expertApplication?.id === applicationId && expertApplication.files.some((file) => file.id === fileId)
      ? delay({ url: '#mock-file', expiresAt: new Date(Date.now() + 300_000).toISOString() })
      : notFound('File'),

  decideExpertApplication: (id, { decision, note }) => {
    if (expertApplication?.id !== id || expertApplication.status !== 'submitted') {
      return Promise.reject({ status: 409, message: 'This application is not waiting for a decision.' })
    }
    const now = new Date()
    expertApplication = {
      ...expertApplication,
      status: decision === 'approve' ? 'approved' : decision === 'reject' ? 'rejected' : 'changes_requested',
      decidedAt: now.toISOString(),
      decisionNote: note,
      closedAt: decision === 'request_changes' ? undefined : now.toISOString(),
      changesDueAt:
        decision === 'request_changes'
          ? new Date(now.getTime() + 60 * 86_400_000).toISOString()
          : undefined,
    }
    if (decision === 'approve' && !profile.roles.includes('expert')) {
      profile.roles = [...profile.roles, 'expert']
    }
    return delay(adminView(expertApplication))
  },

  getProfile: () =>
  delay({
    ...profile,
    skills: [...profile.skills],
    interests: [...profile.interests],
  }),

updateProfile: (input) => {
  // Mirrors the API: omitted fields are kept and '' clears optional text.
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue
    Object.assign(profile, {
      [key]: ['headline', 'bio', 'location'].includes(key) && value === '' ? undefined : value,
    })
  }

  return delay({
    ...profile,
    skills: [...profile.skills],
    interests: [...profile.interests],
  })
},
  listProjects: () =>
    delay(
      projects.map((project) => ({
        ...project,
        technologies: [...project.technologies],
      })),
    ),

  createProject: (input) => {
    const now = new Date().toISOString()

    const project: LearnerProject = {
      id: crypto.randomUUID(),
      ...input,
      technologies: [...input.technologies],
      createdAt: now,
      updatedAt: now,
    }

    projects = [project, ...projects]
    return delay(project)
  },

  updateProject: (id, input) => {
    const index = projects.findIndex((project) => project.id === id)

    if (index === -1) return notFound('Project')

    const updated: LearnerProject = {
      ...projects[index],
      ...input,
      technologies: [...input.technologies],
      projectUrl: input.projectUrl || undefined,
      completedAt: input.completedAt || undefined,
      updatedAt: new Date().toISOString(),
    }

    projects[index] = updated
    return delay(updated)
  },

  deleteProject: (id) => {
    const before = projects.length
    projects = projects.filter((project) => project.id !== id)

    return before === projects.length
      ? notFound('Project')
      : delay(undefined)
  },

  listAcademies: () => delay(academies),

  listProgrammes: (academyId) =>
    delay(programmes.filter((programme) => programme.academyId === academyId)),

  listCourses: ({ search = '', page = 1, pageSize = 12, programmeId } = {}) => {
    let pool = courses
    if (programmeId) {
      const ids = programmeCourses[programmeId]
      if (!ids) return notFound('Programme')
      pool = ids.flatMap((id) => courses.filter((course) => course.id === id))
    }
    const filtered = pool.filter((course) =>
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

  getPortfolio: (learnerId) => {
    if (learnerId !== profile.id || !profile.portfolioPublic) return notFound('Portfolio')
    const portfolio: LearnerPortfolio = {
      id: profile.id,
      firstName: profile.firstName,
      lastName: profile.lastName,
      headline: profile.headline,
      bio: profile.bio,
      location: profile.location,
      avatarUrl: profile.avatarUrl,
      skills: [...profile.skills],
      interests: [...profile.interests],
      projects: projects.map((project) => ({ ...project, technologies: [...project.technologies] })),
      certificates: certificates.map((certificate) => ({
        courseTitle: certificate.courseTitle,
        courseSlug: certificate.courseSlug,
        issuedAt: certificate.issuedAt,
        verificationCode: certificate.verificationCode,
        creditHours: certificate.creditHours,
      })),
    }
    return delay(portfolio)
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
