import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getClient } from './client'
import type { PaymentMethodId } from './types'

/**
 * Query keys live in one place so cache invalidation stays predictable.
 */
export const queryKeys = {
  profile: ['profile'] as const,
  academies: ['academies'] as const,
  programmes: (academyId: string) => ['programmes', academyId] as const,
  courses: (search: string, page: number) => ['courses', { search, page }] as const,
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

export function useAcademies() {
  return useQuery({
    queryKey: queryKeys.academies,
    queryFn: async () => (await getClient()).listAcademies(),
  })
}

export function useCourses(search = '', page = 1) {
  return useQuery({
    queryKey: queryKeys.courses(search, page),
    queryFn: async () => (await getClient()).listCourses({ search, page }),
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
    mutationFn: async (courseId: string) => (await getClient()).enroll(courseId),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.enrollments }),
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
