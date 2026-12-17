import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isApiError } from '@/lib/http'
import { getClient } from './client'
import type {
  AuthoredCourse,
  CourseDecision,
  CourseDraftContent,
  CourseListStatus,
  CourseSubmissionStatus,
  CourseTakedownKind,
  ExpertApplicationInput,
  ExpertApplicationStatus,
  ExpertDecision,
  ExpertFileKind,
  ExpertResubmissionInput,
  LearnerProjectInput,
  AdminListing,
  ListingInput,
  ListingKind,
  ListingStatus,
  MarketplaceApplicationStatus,
  WorkMode,
  PaymentMethodId,
  UpdateLearnerProfileInput,
} from './types'

/**
 * Query keys live in one place so cache invalidation stays predictable.
 */
export const queryKeys = {
  profile: ['profile'] as const,
  academies: ['academies'] as const,
    projects: ['projects'] as const,
  programmes: (academyId: string) => ['programmes', academyId] as const,
  courses: (search: string, page: number, programmeId?: string) =>
    ['courses', { search, page, programmeId }] as const,
  portfolio: (learnerId: string) => ['portfolio', learnerId] as const,
  myExpertApplication: ['expert-application', 'mine'] as const,
  expertApplications: (status: string, page: number) =>
    ['expert-applications', { status, page }] as const,
  expertApplication: (id: string) => ['expert-application', id] as const,
  course: (slug: string) => ['course', slug] as const,
  enrollments: ['enrollments'] as const,
  assessment: (courseId: string) => ['assessment', courseId] as const,
  certificates: ['certificates'] as const,
  inProgress: ['enrollments', 'in-progress'] as const,
  recommended: ['recommendations'] as const,
  order: (slug: string) => ['order', slug] as const,
  paymentMethods: ['payment-methods'] as const,
  bankTransfer: (slug: string) => ['order', slug, 'bank-transfer'] as const,
  ussd: (slug: string) => ['order', slug, 'ussd'] as const,
  certificate: (id: string) => ['certificate', id] as const,
  player: (slug: string) => ['player', slug] as const,
  lesson: (slug: string, lessonId: string) => ['lesson', slug, lessonId] as const,
}

export function useProfile() {
  return useQuery({
    queryKey: queryKeys.profile,
    queryFn: async () => (await getClient()).getProfile(),
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: UpdateLearnerProfileInput) =>
      (await getClient()).updateProfile(input),

    onSuccess: (profile) => {
      queryClient.setQueryData(queryKeys.profile, profile)
      // The public portfolio mirrors the profile, so drop any cached copy.
      queryClient.removeQueries({ queryKey: queryKeys.portfolio(profile.id) })
    },
  })
}

export function useProjects() {
  return useQuery({
    queryKey: queryKeys.projects,
    queryFn: async () => (await getClient()).listProjects(),
  })
}

export function useCreateProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: LearnerProjectInput) =>
      (await getClient()).createProject(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.projects }),
  })
}

export function useUpdateProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: string
      input: LearnerProjectInput
    }) => (await getClient()).updateProject(id, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.projects }),
  })
}

export function useDeleteProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) =>
      (await getClient()).deleteProject(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.projects }),
  })
}

export function useAcademies() {
  return useQuery({
    queryKey: queryKeys.academies,
    queryFn: async () => (await getClient()).listAcademies(),
  })
}

export function useProgrammes(academyId: string) {
  return useQuery({
    queryKey: queryKeys.programmes(academyId),
    queryFn: async () => (await getClient()).listProgrammes(academyId),
    enabled: Boolean(academyId),
  })
}

export function usePortfolio(learnerId: string) {
  return useQuery({
    queryKey: queryKeys.portfolio(learnerId),
    queryFn: async () => (await getClient()).getPortfolio(learnerId),
    enabled: Boolean(learnerId),
    // A private portfolio is a normal answer, not a transient failure.
    retry: false,
  })
}

export function useCourses(search = '', page = 1, programmeId?: string) {
  return useQuery({
    queryKey: queryKeys.courses(search, page, programmeId),
    queryFn: async () =>
      (await getClient()).listCourses(programmeId ? { search, page, programmeId } : { search, page }),
    // Keep the current page on screen while the next one loads.
    placeholderData: keepPreviousData,
  })
}

export function useCourse(slug: string) {
  return useQuery({
    queryKey: queryKeys.course(slug),
    queryFn: async () => (await getClient()).getCourse(slug),
    enabled: Boolean(slug),
  })
}

export function useEnrollments() {
  return useQuery({
    queryKey: queryKeys.enrollments,
    queryFn: async () => (await getClient()).listEnrollments(),
  })
}

export function useCoursePlayer(courseSlug: string) {
  return useQuery({
    queryKey: queryKeys.player(courseSlug),
    queryFn: async () => (await getClient()).getCoursePlayer(courseSlug),
    enabled: Boolean(courseSlug),
  })
}

export function useLesson(courseSlug: string, lessonId: string) {
  return useQuery({
    queryKey: queryKeys.lesson(courseSlug, lessonId),
    queryFn: async () => (await getClient()).getLesson(courseSlug, lessonId),
    enabled: Boolean(courseSlug && lessonId),
  })
}

export function useAssessment(courseSlug: string) {
  return useQuery({
    queryKey: queryKeys.assessment(courseSlug),
    queryFn: async () => (await getClient()).getAssessment(courseSlug),
    enabled: Boolean(courseSlug),
    // An attempt in flight must not be replaced by a refetch.
    staleTime: Infinity,
  })
}

export function useSubmitAssessment(courseSlug: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (input: { assessmentId: string; answers: Record<string, string> }) =>
      (await getClient()).submitAssessment(input.assessmentId, input.answers),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.assessment(courseSlug) })
      client.invalidateQueries({ queryKey: queryKeys.certificates })
    },
  })
}

export function useCertificate(id: string) {
  return useQuery({
    queryKey: queryKeys.certificate(id),
    queryFn: async () => (await getClient()).getCertificate(id),
    enabled: Boolean(id),
  })
}

export function useVerifyCertificate() {
  return useMutation({
    mutationFn: async (code: string) => (await getClient()).verifyCertificate(code),
  })
}

export function useRequestPasswordReset() {
  return useMutation({
    mutationFn: async (email: string) => (await getClient()).requestPasswordReset(email),
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: async (input: { token: string; password: string }) =>
      (await getClient()).resetPassword(input.token, input.password),
  })
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: async (token: string) => (await getClient()).verifyEmail(token),
  })
}

export function useResendVerification() {
  return useMutation({
    mutationFn: async (email: string) => (await getClient()).resendVerificationEmail(email),
  })
}

export function useCertificates() {
  return useQuery({
    queryKey: queryKeys.certificates,
    queryFn: async () => (await getClient()).listCertificates(),
  })
}

export function useEnroll() {
  const client = useQueryClient()

  return useMutation({
    mutationFn: async (courseId: string) =>
      (await getClient()).enroll(courseId),

    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.enrollments })
      client.invalidateQueries({ queryKey: queryKeys.inProgress })
    },
  })
}

export function useCompleteLesson(courseId: string, courseSlug?: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (lessonId: string) => (await getClient()).completeLesson(courseId, lessonId),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.enrollments })
      client.invalidateQueries({ queryKey: queryKeys.inProgress })
      if (courseSlug) {
        client.invalidateQueries({ queryKey: queryKeys.player(courseSlug) })
        client.invalidateQueries({ queryKey: ['lesson', courseSlug] })
      }
    },
  })
}

export function useInProgress() {
  return useQuery({
    queryKey: queryKeys.inProgress,
    queryFn: async () => (await getClient()).listInProgress(),
  })
}

export function useRecommended() {
  return useQuery({
    queryKey: queryKeys.recommended,
    queryFn: async () => (await getClient()).listRecommended(),
  })
}

export function useOrderSummary(slug: string) {
  return useQuery({
    queryKey: queryKeys.order(slug),
    queryFn: async () => (await getClient()).getOrderSummary(slug),
    enabled: Boolean(slug),
  })
}

export function usePaymentMethods() {
  return useQuery({
    queryKey: queryKeys.paymentMethods,
    queryFn: async () => (await getClient()).listPaymentMethods(),
    staleTime: Infinity,
  })
}

export function useBankTransferDetails(slug: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.bankTransfer(slug),
    queryFn: async () => (await getClient()).getBankTransferDetails(slug),
    enabled: enabled && Boolean(slug),
  })
}

export function useUssdCodes(slug: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.ussd(slug),
    queryFn: async () => (await getClient()).getUssdCodes(slug),
    enabled: enabled && Boolean(slug),
  })
}

export function useApplyPromoCode(slug: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (code: string) => (await getClient()).applyPromoCode(slug, code),
    onSuccess: (result) => {
      if (result.valid && result.summary) {
        client.setQueryData(queryKeys.order(slug), result.summary)
      }
    },
  })
}

export function useCompleteEnrollment(slug: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (method: PaymentMethodId) =>
      (await getClient()).completeEnrollment(slug, method),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: queryKeys.enrollments })
      client.invalidateQueries({ queryKey: queryKeys.inProgress })
    },
  })
}

/* Expert applications ------------------------------------------------------ */

export function useMyExpertApplication() {
  return useQuery({
    queryKey: queryKeys.myExpertApplication,
    queryFn: async () => (await getClient()).getMyExpertApplication(),
  })
}

export function useUploadExpertFile() {
  return useMutation({
    mutationFn: async (input: { kind: ExpertFileKind; file: File }) =>
      (await getClient()).uploadExpertFile(input.kind, input.file),
  })
}

/** Submit, resubmit and withdraw all return the new state of "my application". */
function useExpertApplicationChange<T>(change: (input: T) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: (result) => {
      client.setQueryData(queryKeys.myExpertApplication, result)
      client.invalidateQueries({ queryKey: queryKeys.profile })
    },
  })
}

export function useSubmitExpertApplication() {
  return useExpertApplicationChange(async (input: ExpertApplicationInput) =>
    (await getClient()).submitExpertApplication(input),
  )
}

export function useResubmitExpertApplication() {
  return useExpertApplicationChange(async (input: ExpertResubmissionInput) =>
    (await getClient()).resubmitExpertApplication(input),
  )
}

export function useWithdrawExpertApplication() {
  return useExpertApplicationChange<void>(async () =>
    (await getClient()).withdrawExpertApplication(),
  )
}

/** Admin queue. An empty status lists every application. */
export function useExpertApplications(status: ExpertApplicationStatus | '', page: number) {
  return useQuery({
    queryKey: queryKeys.expertApplications(status, page),
    queryFn: async () =>
      (await getClient()).listExpertApplications({ ...(status ? { status } : {}), page }),
    placeholderData: keepPreviousData,
  })
}

export function useExpertApplication(id: string) {
  return useQuery({
    queryKey: queryKeys.expertApplication(id),
    queryFn: async () => (await getClient()).getExpertApplication(id),
    enabled: Boolean(id),
  })
}

export function useExpertFileLink(applicationId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (fileId: string) =>
      (await getClient()).getExpertFileLink(applicationId, fileId),
    // View counts change with every link issued.
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.expertApplication(applicationId) }),
  })
}

export function useDecideExpertApplication(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (input: { decision: ExpertDecision; note?: string }) =>
      (await getClient()).decideExpertApplication(id, input),
    onSuccess: (application) => {
      client.setQueryData(queryKeys.expertApplication(id), application)
      client.invalidateQueries({ queryKey: ['expert-applications'] })
    },
  })
}

/* Course authoring ---------------------------------------------------------- */

const authoringKeys = {
  myCourses: ['my-courses'] as const,
  myCourse: (id: string) => ['my-courses', id] as const,
  programmeOptions: ['programmes', 'all'] as const,
}

export function useMyCourses() {
  return useQuery({
    queryKey: authoringKeys.myCourses,
    queryFn: async () => (await getClient()).listMyCourses(),
  })
}

export function useMyCourse(id: string) {
  return useQuery({
    queryKey: authoringKeys.myCourse(id),
    queryFn: async () => (await getClient()).getMyCourse(id),
    enabled: Boolean(id),
    // A course that is not yours (or no longer exists) will not appear on retry.
    retry: (count, error) => !(isApiError(error) && error.status === 404) && count < 2,
  })
}

/** Every change returns the whole course: store it, and refresh the course list. */
function useCourseChange<T>(id: string, change: (input: T) => Promise<AuthoredCourse>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: (course) => {
      client.setQueryData(authoringKeys.myCourse(id), course)
      void client.invalidateQueries({ queryKey: authoringKeys.myCourses, exact: true })
    },
  })
}

export function useCreateCourse() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (title: string) => (await getClient()).createCourse(title),
    onSuccess: (course) => {
      client.setQueryData(authoringKeys.myCourse(course.id), course)
      void client.invalidateQueries({ queryKey: authoringKeys.myCourses, exact: true })
    },
  })
}

export function useSaveCourseDraft(id: string) {
  return useCourseChange(id, async (content: CourseDraftContent) => (await getClient()).saveCourseDraft(id, content))
}

export function useStartCourseEdit(id: string) {
  return useCourseChange<void>(id, async () => (await getClient()).startCourseEdit(id))
}

export function useDiscardCourseDraft(id: string) {
  return useCourseChange<void>(id, async () => (await getClient()).discardCourseDraft(id))
}

export function useSubmitCourse(id: string) {
  return useCourseChange<void>(id, async () => (await getClient()).submitCourse(id))
}

export function useDeleteCourse(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async () => (await getClient()).deleteCourse(id),
    onSuccess: () => {
      client.removeQueries({ queryKey: authoringKeys.myCourse(id) })
      void client.invalidateQueries({ queryKey: authoringKeys.myCourses, exact: true })
    },
  })
}

export function useUploadCourseImage(id: string) {
  return useMutation({
    mutationFn: async (file: File) => (await getClient()).uploadCourseImage(id, file),
  })
}

/** Every published programme with its academy, for choosing where a course belongs. */
export function useProgrammeOptions() {
  return useQuery({
    queryKey: authoringKeys.programmeOptions,
    queryFn: async () => {
      const client = await getClient()
      const academies = await client.listAcademies()
      const groups = await Promise.all(
        academies.map(async (academy) => ({ academy, programmes: await client.listProgrammes(academy.id) })),
      )
      return groups.filter((group) => group.programmes.length > 0)
    },
    staleTime: 5 * 60_000,
  })
}

/* Course review (admins) ---------------------------------------------------- */

const reviewKeys = {
  all: ['course-submissions'] as const,
  list: (status: string, page: number) => ['course-submissions', { status, page }] as const,
  one: (id: string) => ['course-submission', id] as const,
}

export function useCourseSubmissions(status: CourseSubmissionStatus | '', page: number) {
  return useQuery({
    queryKey: reviewKeys.list(status, page),
    queryFn: async () => (await getClient()).listCourseSubmissions({ ...(status ? { status } : {}), page }),
    placeholderData: keepPreviousData,
  })
}

export function useCourseSubmission(id: string) {
  return useQuery({
    queryKey: reviewKeys.one(id),
    queryFn: async () => (await getClient()).getCourseSubmission(id),
    enabled: Boolean(id),
    retry: (count, error) => !(isApiError(error) && error.status === 404) && count < 2,
  })
}

export function useDecideCourseSubmission(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (input: { decision: CourseDecision; note?: string; programmeId?: string | null }) =>
      (await getClient()).decideCourseSubmission(id, input),
    onSuccess: (submission) => {
      client.setQueryData(reviewKeys.one(id), submission)
      void client.invalidateQueries({ queryKey: reviewKeys.all })
      // An approval changes what the catalogue shows.
      void client.invalidateQueries({ queryKey: ['courses'] })
      void client.invalidateQueries({ queryKey: ['course'] })
      void client.invalidateQueries({ queryKey: ['programmes'] })
    },
  })
}
/* Published courses: takedown (admins) --------------------------------------- */

export function useAdminCourses(status: CourseListStatus | '', search: string, page: number) {
  return useQuery({
    queryKey: ['admin-courses', { status, search, page }] as const,
    queryFn: async () =>
      (await getClient()).listAdminCourses({ ...(status ? { status } : {}), ...(search ? { search } : {}), page }),
    placeholderData: keepPreviousData,
  })
}

/** A takedown or restore changes what the catalogue and learners see. */
function useCourseVisibilityChange<T>(change: (input: T) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: () => {
      for (const key of ['admin-courses', 'courses', 'course', 'programmes', 'recommendations', 'my-courses']) {
        void client.invalidateQueries({ queryKey: [key] })
      }
    },
  })
}

export function useTakeDownCourse() {
  return useCourseVisibilityChange(
    async ({ id, ...input }: { id: string; kind: CourseTakedownKind; reason: string }) =>
      (await getClient()).takeDownCourse(id, input),
  )
}

export function useRestoreCourse() {
  return useCourseVisibilityChange(
    async ({ id, ...input }: { id: string; reason?: string }) => (await getClient()).restoreCourse(id, input),
  )
}

/* Marketplace ------------------------------------------------------------------ */

const marketKeys = {
  listings: (filters: object) => ['listings', filters] as const,
  listing: (id: string) => ['listing', id] as const,
  mine: ['marketplace-applications', 'mine'] as const,
  adminListings: (filters: object) => ['admin-listings', filters] as const,
  adminListing: (id: string) => ['admin-listing', id] as const,
  applicants: (id: string, filters: object) => ['listing-applications', id, filters] as const,
  experts: ['listing-experts'] as const,
}

const notFoundIsFinal = (count: number, error: unknown) =>
  !(isApiError(error) && error.status === 404) && count < 2

export function useListings(filters: { kind?: ListingKind; workMode?: WorkMode; search: string; page: number }) {
  return useQuery({
    queryKey: marketKeys.listings(filters),
    queryFn: async () =>
      (await getClient()).listListings({
        ...(filters.kind ? { kind: filters.kind } : {}),
        ...(filters.workMode ? { workMode: filters.workMode } : {}),
        ...(filters.search ? { search: filters.search } : {}),
        page: filters.page,
      }),
    placeholderData: keepPreviousData,
  })
}

/** Keyed on the session too: signed-in viewers also get their own application. */
export function useListing(id: string, viewerId?: string) {
  return useQuery({
    queryKey: [...marketKeys.listing(id), viewerId ?? null] as const,
    queryFn: async () => (await getClient()).getListing(id),
    enabled: Boolean(id),
    retry: notFoundIsFinal,
  })
}

export function useMyMarketplaceApplications() {
  return useQuery({
    queryKey: marketKeys.mine,
    queryFn: async () => (await getClient()).listMyMarketplaceApplications(),
  })
}

/** Applying or withdrawing changes the listing page and the learner's list. */
function useMyApplicationChange<T>(change: (input: T) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: marketKeys.mine })
      void client.invalidateQueries({ queryKey: ['listing'] })
    },
  })
}

export function useApplyToListing(id: string) {
  return useMyApplicationChange(async (input: { note: string; cv?: File }) =>
    (await getClient()).applyToListing(id, input),
  )
}

export function useWithdrawMarketplaceApplication() {
  return useMyApplicationChange(async (id: string) => (await getClient()).withdrawMarketplaceApplication(id))
}

export function useAdminListings(filters: { status?: ListingStatus; search: string; page: number }) {
  return useQuery({
    queryKey: marketKeys.adminListings(filters),
    queryFn: async () =>
      (await getClient()).listAdminListings({
        ...(filters.status ? { status: filters.status } : {}),
        ...(filters.search ? { search: filters.search } : {}),
        page: filters.page,
      }),
    placeholderData: keepPreviousData,
  })
}

export function useAdminListing(id: string) {
  return useQuery({
    queryKey: marketKeys.adminListing(id),
    queryFn: async () => (await getClient()).getAdminListing(id),
    enabled: Boolean(id),
    retry: notFoundIsFinal,
  })
}

export function useListingExperts(enabled: boolean) {
  return useQuery({
    queryKey: marketKeys.experts,
    queryFn: async () => (await getClient()).listListingExperts(),
    enabled,
    staleTime: 5 * 60_000,
  })
}

/** Any listing change can alter what the public marketplace shows. */
function useListingChange<T>(change: (input: T) => Promise<AdminListing | void>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: (listing) => {
      if (listing) client.setQueryData(marketKeys.adminListing(listing.id), listing)
      for (const key of ['admin-listings', 'listings', 'listing']) {
        void client.invalidateQueries({ queryKey: [key] })
      }
    },
  })
}

export function useCreateListing() {
  return useListingChange(async (input: ListingInput) => (await getClient()).createListing(input))
}

export function useUpdateListing(id: string) {
  return useListingChange(async (input: ListingInput) => (await getClient()).updateListing(id, input))
}

export function usePublishListing(id: string) {
  return useListingChange<void>(async () => (await getClient()).publishListing(id))
}

export function useCloseListing(id: string) {
  return useListingChange<void>(async () => (await getClient()).closeListing(id))
}

export function useDeleteListing(id: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async () => (await getClient()).deleteListing(id),
    onSuccess: () => {
      client.removeQueries({ queryKey: marketKeys.adminListing(id) })
      void client.invalidateQueries({ queryKey: ['admin-listings'] })
    },
  })
}

export function useListingApplications(id: string, filters: { status?: MarketplaceApplicationStatus; page: number }) {
  return useQuery({
    queryKey: marketKeys.applicants(id, filters),
    queryFn: async () =>
      (await getClient()).listListingApplications(id, {
        ...(filters.status ? { status: filters.status } : {}),
        page: filters.page,
      }),
    enabled: Boolean(id),
    placeholderData: keepPreviousData,
  })
}

/** Status changes and CV links both change what the applicant list shows. */
function useApplicantChange<T, R>(listingId: string, change: (input: T) => Promise<R>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['listing-applications', listingId] })
      void client.invalidateQueries({ queryKey: marketKeys.adminListing(listingId) })
    },
  })
}

export function useSetMarketplaceApplicationStatus(listingId: string) {
  return useApplicantChange(
    listingId,
    async ({ id, ...input }: { id: string; status: MarketplaceApplicationStatus; note?: string }) =>
      (await getClient()).setMarketplaceApplicationStatus(id, input),
  )
}

export function useMarketplaceCvLink(listingId: string) {
  return useApplicantChange(listingId, async (applicationId: string) =>
    (await getClient()).getMarketplaceCvLink(applicationId),
  )
}

/* Learner-expert connections ---------------------------------------------- */

const connectionKeys = {
  experts: (filters: { search: string; page: number }) => ['experts', filters] as const,
  expert: (id: string) => ['expert', id] as const,
  mine: ['connections', 'mine'] as const,
  incoming: (filters: { status: 'pending' | 'accepted'; page: number }) => ['expert-connections', filters] as const,
}

export function useExperts(filters: { search: string; page: number }) {
  return useQuery({
    queryKey: connectionKeys.experts(filters),
    queryFn: async () =>
      (await getClient()).listExperts({ ...(filters.search ? { search: filters.search } : {}), page: filters.page }),
    placeholderData: keepPreviousData,
  })
}

/** Keyed on the session too: signed-in viewers also get where they stand with the expert. */
export function useExpert(id: string, viewerId?: string) {
  return useQuery({
    queryKey: [...connectionKeys.expert(id), viewerId ?? null] as const,
    queryFn: async () => (await getClient()).getExpert(id),
    enabled: Boolean(id),
    retry: notFoundIsFinal,
  })
}

export function useMyConnections() {
  return useQuery({
    queryKey: connectionKeys.mine,
    queryFn: async () => (await getClient()).listMyConnections(),
  })
}

/** A learner's request, cancel or remove changes their list and the expert's profile page. */
function useMyConnectionChange<T>(change: (input: T) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: connectionKeys.mine })
      void client.invalidateQueries({ queryKey: ['expert'] })
    },
  })
}

export function useRequestConnection(expertId: string) {
  return useMyConnectionChange(async (note: string | undefined) => (await getClient()).requestConnection(expertId, note))
}

export function useCancelConnection() {
  return useMyConnectionChange(async (id: string) => (await getClient()).cancelConnection(id))
}

export function useRemoveConnection() {
  return useMyConnectionChange(async (id: string) => (await getClient()).removeConnection(id))
}

export function useExpertConnections(filters: { status: 'pending' | 'accepted'; page: number }) {
  return useQuery({
    queryKey: connectionKeys.incoming(filters),
    queryFn: async () => (await getClient()).listExpertConnections(filters),
    placeholderData: keepPreviousData,
  })
}

/** Accepting moves a request between the expert's two lists, so both refresh. */
function useExpertConnectionChange<T>(change: (input: T) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: () => void client.invalidateQueries({ queryKey: ['expert-connections'] }),
  })
}

export function useRespondToConnection() {
  return useExpertConnectionChange(async ({ id, decision }: { id: string; decision: 'accept' | 'decline' }) =>
    (await getClient()).respondToConnection(id, decision),
  )
}

export function useRemoveExpertConnection() {
  return useExpertConnectionChange(async (id: string) => (await getClient()).removeExpertConnection(id))
}
