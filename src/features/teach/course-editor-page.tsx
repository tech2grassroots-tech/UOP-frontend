import { useEffect, useMemo, useRef, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ExternalLink, FileQuestion } from 'lucide-react'
import { FormProvider, useForm, useFormState } from 'react-hook-form'
import { Link, useBlocker, useNavigate, useParams } from 'react-router-dom'
import {
  useDeleteCourse,
  useDiscardCourseDraft,
  useMyCourse,
  useSaveCourseDraft,
  useStartCourseEdit,
  useSubmitCourse,
} from '@/api/queries'
import type { AuthoredCourse, CourseDraftContent, CourseMedia } from '@/api/types'
import { CourseAuthoringStatus } from '@/components/course'
import {
  Alert,
  Button,
  Card,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  ErrorState,
  Skeleton,
  toast,
} from '@/components/ui'
import { formatDate } from '@/lib/format'
import { errorMessage, isApiError } from '@/lib/http'
import { LearnerShell } from '@/features/dashboard/learner-shell'
import {
  courseSchema,
  describePath,
  toContent,
  toForm,
  toFormPath,
  type CourseFormValues,
} from './course-form-model'
import { EditorContext, type EditorContextValue } from './course-editor-context'
import {
  AssessmentSection,
  DetailsSection,
  FaqsSection,
  ImagesSection,
  ModulesSection,
  OutcomesSection,
} from './course-form-sections'

/**
 * Where an expert writes a course and sends it for review. Built from the UI
 * kit: the design file has no screen for this yet.
 */
export function CourseEditorPage() {
  const { courseId = '' } = useParams()
  const course = useMyCourse(courseId)

  return (
    <LearnerShell>
      <div className="flex flex-col gap-6">
        <div>
          <Button asChild variant="link" size="sm" className="px-0">
            <Link to="/teach">
              <ArrowLeft aria-hidden className="size-4" />
              My courses
            </Link>
          </Button>
        </div>

        {course.isLoading ? (
          <div className="flex flex-col gap-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : isApiError(course.error) && course.error.status === 404 ? (
          <EmptyState
            title="Course not found"
            description="It may have been deleted, or it belongs to someone else."
            icon={<FileQuestion aria-hidden strokeWidth={1.5} />}
            action={
              <Button asChild>
                <Link to="/teach">Back to my courses</Link>
              </Button>
            }
          />
        ) : course.isError || !course.data ? (
          <ErrorState
            title="We could not load this course"
            error={course.error}
            onRetry={() => void course.refetch()}
          />
        ) : (
          // A fresh form whenever the course moves between editable and read-only.
          <CourseWorkspace key={workspaceKey(course.data)} course={course.data} />
        )}
      </div>
    </LearnerShell>
  )
}

type Mode = 'edit' | 'submitted' | 'live'

const modeOf = (course: AuthoredCourse): Mode =>
  !course.draft ? 'live' : course.draft.status === 'submitted' ? 'submitted' : 'edit'

const workspaceKey = (course: AuthoredCourse) => `${course.id}:${modeOf(course)}`

function CourseWorkspace({ course }: { course: AuthoredCourse }) {
  const mode = modeOf(course)
  const content = course.draft?.content ?? course.live
  const startEdit = useStartCourseEdit(course.id)

  const beginEdit = async () => {
    try {
      await startEdit.mutateAsync()
    } catch (error) {
      toast.error(errorMessage(error, 'We could not start editing. Please try again.'))
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-heading-page font-bold wrap-break-word text-ink">
            {content?.title || 'Untitled course'}
          </h1>
          <CourseAuthoringStatus
            published={course.published}
            draftStatus={course.draft?.status}
            takedown={course.takedown}
          />
        </div>
        {course.published && !course.takedown ? (
          <a
            href={`/courses/${course.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1 text-ui-md text-brand hover:underline"
          >
            View the published course
            <ExternalLink aria-hidden className="size-3.5" />
          </a>
        ) : null}
      </header>

      {course.takedown ? (
        <Alert variant="danger" title="The UOP team has taken this course down">
          {course.takedown === 'hidden'
            ? 'It is no longer in the catalogue and new learners cannot enrol. Learners already enrolled can still finish it.'
            : 'It is no longer in the catalogue and enrolled learners cannot open it. Their progress and certificates are kept.'}{' '}
          Contact the UOP team if you have questions.
        </Alert>
      ) : null}

      {mode === 'live' ? (
        <Alert title="This course is published">
          <p>
            Learners see the version below. To change it, start an edit. Your changes go to our team
            for review and learners keep seeing this version until they are approved.
          </p>
          <div className="pt-3">
            <Button size="sm" isLoading={startEdit.isPending} disabled={startEdit.isPending} onClick={() => void beginEdit()}>
              Edit course
            </Button>
          </div>
        </Alert>
      ) : null}

      {mode === 'submitted' && course.draft ? (
        <Alert title="Waiting for review">
          Sent {course.draft.submittedAt ? formatDate(course.draft.submittedAt) : ''}. We will email you
          when our team has reviewed it. While it waits, it cannot be changed.
          {course.published ? ' Learners keep seeing the published version until the changes are approved.' : ''}
        </Alert>
      ) : null}

      {mode === 'edit' && course.draft?.status === 'changes_requested' ? (
        <Alert variant="danger" title="Our team asked for changes">
          <p className="whitespace-pre-line">{course.draft.reviewNote}</p>
          <p className="pt-2">Make the changes below, then send the course for review again.</p>
        </Alert>
      ) : null}

      {content ? (
        <CourseEditor course={course} content={content} readOnly={mode !== 'edit'} />
      ) : (
        <ErrorState title="This course has no content to show" />
      )}
    </div>
  )
}

/* Editor ------------------------------------------------------------------- */

type Confirm = null | 'submit' | 'discard' | 'delete' | { removeModule: number; remove: () => void }

function CourseEditor({
  course,
  content,
  readOnly,
}: {
  course: AuthoredCourse
  content: CourseDraftContent
  readOnly: boolean
}) {
  const navigate = useNavigate()
  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: toForm(content),
  })
  const save = useSaveCourseDraft(course.id)
  const submit = useSubmitCourse(course.id)
  const discard = useDiscardCourseDraft(course.id)
  const remove = useDeleteCourse(course.id)

  const [serverErrors, setServerErrors] = useState<Record<string, string>>({})
  const [problems, setProblems] = useState<{ title: string; items: string[] } | null>(null)
  const [uploaded, setUploaded] = useState<CourseMedia[]>([])
  const [confirm, setConfirm] = useState<Confirm>(null)
  // Set just before leaving on purpose (after deleting), so the unsaved-changes guard stays quiet.
  const leaving = useRef(false)

  const { isDirty } = useFormState({ control: form.control })
  const busy = save.isPending || submit.isPending || discard.isPending || remove.isPending

  const context = useMemo<EditorContextValue>(() => {
    const media = [...course.media, ...uploaded.filter((item) => !course.media.some((known) => known.id === item.id))]
    return {
      courseId: course.id,
      readOnly,
      serverErrors,
      clearServerErrors: () => {
        setServerErrors({})
        setProblems(null)
      },
      media,
      addMedia: (item) => setUploaded((existing) => [...existing, item]),
    }
  }, [course.id, course.media, uploaded, readOnly, serverErrors])

  // Unsaved changes: warn before closing the tab or leaving the page.
  useEffect(() => {
    if (!isDirty || readOnly) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty, readOnly])
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      !readOnly && !leaving.current && isDirty && currentLocation.pathname !== nextLocation.pathname,
  )

  /** Shows the API's field errors against the fields, with a list at the top. */
  const showProblems = (error: unknown, title: string): boolean => {
    const fieldErrors = isApiError(error) ? error.fieldErrors : undefined
    if (!fieldErrors || !Object.keys(fieldErrors).length) return false
    setServerErrors(
      Object.fromEntries(Object.entries(fieldErrors).map(([path, message]) => [toFormPath(path), message])),
    )
    setProblems({
      title,
      items: Object.entries(fieldErrors).map(([path, message]) => `${describePath(path)}: ${message}`),
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return true
  }

  /** Saves the draft. Returns false when it did not save. */
  const persist = async (values: CourseFormValues): Promise<boolean> => {
    setServerErrors({})
    setProblems(null)
    const snapshot = JSON.stringify(values)
    try {
      const saved = await save.mutateAsync(toContent(values))
      // Take the saved version (new item IDs, tidied links) unless typing continued meanwhile.
      if (saved.draft && JSON.stringify(form.getValues()) === snapshot) form.reset(toForm(saved.draft.content))
      return true
    } catch (error) {
      if (!showProblems(error, 'Some fields need attention before this can be saved')) {
        toast.error(errorMessage(error, 'We could not save your course. Please try again.'))
      }
      return false
    }
  }

  const onInvalid = () => toast.error('Check the highlighted fields.')

  const saveDraft = form.handleSubmit(async (values) => {
    if (await persist(values)) toast.success('Draft saved.')
  }, onInvalid)

  const sendForReview = form.handleSubmit(async (values) => {
    if (!(await persist(values))) {
      setConfirm(null)
      return
    }
    try {
      await submit.mutateAsync()
      setConfirm(null)
      toast.success('Sent for review. We will email you when our team has reviewed it.')
    } catch (error) {
      setConfirm(null)
      if (!showProblems(error, 'Your course is not ready to send yet')) {
        toast.error(errorMessage(error, 'We could not send your course. Please try again.'))
      }
    }
  }, () => {
    setConfirm(null)
    onInvalid()
  })

  const discardChanges = async () => {
    try {
      leaving.current = true
      await discard.mutateAsync()
      setConfirm(null)
      toast.success('Changes discarded. The published course is unchanged.')
    } catch (error) {
      leaving.current = false
      toast.error(errorMessage(error, 'We could not discard your changes. Please try again.'))
    }
  }

  const deleteCourse = async () => {
    try {
      leaving.current = true
      await remove.mutateAsync()
      toast.success('Course deleted.')
      navigate('/teach', { replace: true })
    } catch (error) {
      leaving.current = false
      toast.error(errorMessage(error, 'We could not delete the course. Please try again.'))
    }
  }

  return (
    <EditorContext.Provider value={context}>
      <FormProvider {...form}>
        <form noValidate onSubmit={(event) => void saveDraft(event)} className="flex flex-col gap-6">
          {problems ? (
            <Alert variant="danger" title={problems.title}>
              <ul className="list-disc pl-5">
                {problems.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Alert>
          ) : null}

          <fieldset disabled={readOnly || busy} className="flex min-w-0 flex-col gap-6">
            <DetailsSection />
            <ImagesSection />
            <OutcomesSection />
            <ModulesSection
              onRemoveModule={(index, removeModule) => {
                const lessons = form.getValues(`modules.${index}.lessons`).length
                if (lessons) setConfirm({ removeModule: index, remove: removeModule })
                else removeModule()
              }}
            />
            <AssessmentSection />
            <FaqsSection />
          </fieldset>

          {!readOnly ? (
            <Card className="sticky bottom-0 z-10 flex flex-wrap items-center gap-3 rounded-lg p-4 shadow-lg">
              <Button type="submit" variant="secondary" isLoading={save.isPending && !confirm} disabled={busy}>
                Save draft
              </Button>
              <Button type="button" disabled={busy} onClick={() => setConfirm('submit')}>
                Send for review
              </Button>
              <span className="text-label-sm text-ink-muted" aria-live="polite">
                {isDirty
                  ? 'Unsaved changes'
                  : course.draft
                    ? `Saved ${formatDate(course.draft.updatedAt)}`
                    : ''}
              </span>
              <span className="flex-1" />
              {course.published ? (
                <Button type="button" variant="ghost" disabled={busy} onClick={() => setConfirm('discard')}>
                  Discard changes
                </Button>
              ) : null}
              {course.canDelete ? (
                <Button type="button" variant="ghost" disabled={busy} onClick={() => setConfirm('delete')}>
                  Delete course
                </Button>
              ) : null}
            </Card>
          ) : null}
        </form>
      </FormProvider>

      <ConfirmDialog
        open={confirm === 'submit'}
        title="Send this course for review?"
        description={
          course.published
            ? 'Your changes are saved and sent to our team. Learners keep seeing the published version until the changes are approved. You cannot edit while it is being reviewed.'
            : 'Your course is saved and sent to our team. You cannot edit it while it is being reviewed. We will email you when there is a decision.'
        }
        confirmLabel="Send for review"
        pending={save.isPending || submit.isPending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => void sendForReview()}
      />
      <ConfirmDialog
        open={confirm === 'discard'}
        title="Discard your changes?"
        description="Everything you changed since you started this edit is thrown away. The published course stays as it is."
        confirmLabel="Discard changes"
        destructive
        pending={discard.isPending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => void discardChanges()}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        title="Delete this course?"
        description="The course and its images are deleted for good. This cannot be undone."
        confirmLabel="Delete course"
        destructive
        pending={remove.isPending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => void deleteCourse()}
      />
      <ConfirmDialog
        open={typeof confirm === 'object' && confirm !== null}
        title="Remove this module?"
        description="Its lessons are removed too. Nothing is lost until you save."
        confirmLabel="Remove module"
        destructive
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          if (typeof confirm === 'object' && confirm !== null) confirm.remove()
          setConfirm(null)
        }}
      />
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Leave without saving?"
        description="You have changes that are not saved yet."
        confirmLabel="Leave"
        cancelLabel="Stay"
        destructive
        onCancel={() => blocker.reset?.()}
        onConfirm={() => blocker.proceed?.()}
      />
    </EditorContext.Provider>
  )
}

function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive,
  pending,
  onCancel,
  onConfirm,
}: {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  destructive?: boolean
  pending?: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !pending) onCancel()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" disabled={pending} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'destructive' : 'primary'}
            isLoading={pending}
            disabled={pending}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
