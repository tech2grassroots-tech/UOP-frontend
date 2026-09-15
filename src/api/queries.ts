import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getClient } from './client'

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

export function useCompleteLesson(courseId: string) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (lessonId: string) => (await getClient()).completeLesson(courseId, lessonId),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.enrollments }),
  })
}
