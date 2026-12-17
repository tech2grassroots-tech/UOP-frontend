import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { NotebookPen, Plus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useCreateCourse, useMyCourses } from '@/api/queries'
import { COURSE_LIMITS } from '@/api/types'
import { CourseAuthoringStatus } from '@/components/course'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from '@/components/ui'
import { formatDate } from '@/lib/format'
import { errorMessage, isApiError } from '@/lib/http'
import { LearnerShell } from '@/features/dashboard/learner-shell'

/**
 * An expert's courses: drafts, courses waiting for review and published ones.
 * Built from the UI kit: the design file has no screen for this yet.
 */
export function MyCoursesPage() {
  const courses = useMyCourses()
  const [creating, setCreating] = useState(false)

  return (
    <LearnerShell>
      <div className="flex flex-col gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-heading-page font-bold text-ink">My courses</h1>
            <p className="pt-1 text-body-lg text-ink-muted">
              Write courses for UOP learners. Our team reviews each course, and each change to a
              published course, before learners see it.
            </p>
          </div>
          <Button onClick={() => setCreating(true)}>
            <Plus aria-hidden className="size-4" />
            New course
          </Button>
        </header>

        {courses.isLoading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : courses.isError || !courses.data ? (
          <ErrorState
            title="We could not load your courses"
            error={courses.error}
            onRetry={() => void courses.refetch()}
          />
        ) : !courses.data.length ? (
          <EmptyState
            title="No courses yet"
            description="Start with a title. You can save your work as you go and send it for review when it is ready."
            icon={<NotebookPen aria-hidden strokeWidth={1.5} />}
            action={<Button onClick={() => setCreating(true)}>Start a course</Button>}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last changed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.data.map((course) => (
                <TableRow key={course.id}>
                  <TableCell>
                    <Link
                      to={`/teach/courses/${course.id}`}
                      className="font-semibold wrap-break-word text-ink hover:text-brand hover:underline"
                    >
                      {course.title || 'Untitled course'}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <CourseAuthoringStatus
                      published={course.published}
                      draftStatus={course.draftStatus}
                      takedown={course.takedown}
                    />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-ink-muted">
                    {formatDate(course.updatedAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
      <NewCourseDialog open={creating} onOpenChange={setCreating} />
    </LearnerShell>
  )
}

const schema = z.object({
  title: z
    .string()
    .trim()
    .min(COURSE_LIMITS.titleMinLength, `Use at least ${COURSE_LIMITS.titleMinLength} characters.`)
    .max(COURSE_LIMITS.titleMaxLength, `Keep this to ${COURSE_LIMITS.titleMaxLength} characters or fewer.`),
})

type FormValues = z.infer<typeof schema>

function NewCourseDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const create = useCreateCourse()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { title: '' } })

  const save = async ({ title }: FormValues) => {
    try {
      const course = await create.mutateAsync(title)
      reset()
      onOpenChange(false)
      navigate(`/teach/courses/${course.id}`)
    } catch (error) {
      const message = isApiError(error) ? error.fieldErrors?.title : undefined
      if (message) setError('title', { message })
      else toast.error(errorMessage(error, 'We could not create the course. Please try again.'))
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!create.isPending) onOpenChange(next)
      }}
    >
      <DialogContent>
        <form noValidate onSubmit={handleSubmit((values) => void save(values))} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>New course</DialogTitle>
            <DialogDescription>
              Give it a working title. You can change it at any time before you send it for review.
            </DialogDescription>
          </DialogHeader>
          <Field label="Course title" required error={errors.title?.message}>
            {(props) => (
              <Input maxLength={COURSE_LIMITS.titleMaxLength} autoFocus {...register('title')} {...props} />
            )}
          </Field>
          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              disabled={create.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" isLoading={create.isPending} disabled={create.isPending}>
              Create course
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
