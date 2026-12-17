import { useState } from 'react'
import { ArrowLeft, CheckCircle2, Circle, FileQuestion } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useCourseSubmission, useDecideCourseSubmission, useProgrammeOptions } from '@/api/queries'
import {
  COURSE_LIMITS,
  type AdminCourseSubmission,
  type CourseDecision,
  type CourseDraftContent,
  type CourseMedia,
  type ProgrammeRef,
} from '@/api/types'
import { CourseSubmissionBadge, LessonText, YouTubePlayer } from '@/components/course'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  Badge,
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
  Field,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Textarea,
  toast,
} from '@/components/ui'
import { formatDate, formatDurationShort } from '@/lib/format'
import { errorMessage, isApiError } from '@/lib/http'
import { LearnerShell } from '@/features/dashboard/learner-shell'
import { courseChanges } from './course-changes'

/**
 * Review of a course an expert sent in: a full preview, what an edit changes,
 * and the decision. Built from the UI kit: the design file has no screen for this.
 */
export function CourseSubmissionPage() {
  const { submissionId = '' } = useParams()
  const submission = useCourseSubmission(submissionId)

  return (
    <LearnerShell>
      <div className="flex flex-col gap-6">
        <div>
          <Button asChild variant="link" size="sm" className="px-0">
            <Link to="/admin/course-submissions">
              <ArrowLeft aria-hidden className="size-4" />
              Course reviews
            </Link>
          </Button>
        </div>
        {submission.isLoading ? (
          <div className="flex flex-col gap-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        ) : isApiError(submission.error) && submission.error.status === 404 ? (
          <EmptyState
            title="Submission not found"
            description="Check the link, or find the course in the review queue."
            icon={<FileQuestion aria-hidden strokeWidth={1.5} />}
            action={
              <Button asChild>
                <Link to="/admin/course-submissions">Back to course reviews</Link>
              </Button>
            }
          />
        ) : submission.isError || !submission.data ? (
          <ErrorState
            title="We could not load this submission"
            error={submission.error}
            onRetry={() => void submission.refetch()}
          />
        ) : (
          <SubmissionView submission={submission.data} />
        )}
      </div>
    </LearnerShell>
  )
}

const placeLabel = (programme?: ProgrammeRef) =>
  programme ? `${programme.academyName} · ${programme.title}` : 'Not in a programme'

function SubmissionView({ submission }: { submission: AdminCourseSubmission }) {
  const changes = submission.live ? courseChanges(submission.live, submission.content) : null

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-heading-page font-bold wrap-break-word text-ink">{submission.title}</h1>
          <CourseSubmissionBadge status={submission.status} />
          <Badge variant="neutral" size="sm">
            {submission.isUpdate ? 'Edit to a published course' : 'New course'}
          </Badge>
        </div>
        <p className="text-ui-md text-ink-muted">
          {submission.author ? `By ${submission.author.name} (${submission.author.email})` : 'Author account deleted'}
          {' · '}Sent {formatDate(submission.submittedAt)}
        </p>
      </header>

      {submission.status !== 'pending' ? (
        <Alert
          variant={submission.status === 'approved' ? 'success' : 'info'}
          title={submission.status === 'approved' ? 'Approved' : 'Changes requested'}
        >
          <p>
            {submission.decidedBy ? `By ${submission.decidedBy.name}` : 'Decided'}
            {submission.decidedAt ? ` on ${formatDate(submission.decidedAt)}` : ''}.
            {submission.status === 'approved' ? ` Programme: ${placeLabel(submission.currentProgramme)}.` : ''}
          </p>
          {submission.note ? <p className="pt-2 whitespace-pre-line">{submission.note}</p> : null}
        </Alert>
      ) : null}

      <DecisionPanel submission={submission} />

      {changes ? (
        <Card className="flex flex-col gap-3 rounded-lg p-5 md:p-7">
          <h2 className="text-heading-md font-semibold text-ink">What this edit changes</h2>
          {changes.length ? (
            <ul className="flex list-disc flex-col gap-1 pl-5 text-ui-md text-ink">
              {changes.map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          ) : (
            <p className="text-ui-md text-ink-muted">Nothing differs from the published course.</p>
          )}
          <p className="text-label-sm text-ink-muted">
            Learners keep their progress on lessons that stay. Anyone part-way through the assessment
            keeps the questions they started with.
          </p>
        </Card>
      ) : null}

      <CoursePreview content={submission.content} media={submission.media} />
    </div>
  )
}

/* Decision ------------------------------------------------------------------ */

const NO_PROGRAMME = 'none'

function DecisionPanel({ submission }: { submission: AdminCourseSubmission }) {
  const [decision, setDecision] = useState<CourseDecision | null>(null)

  if (submission.status !== 'pending') return null
  if (!submission.canDecide) {
    return (
      <Alert title="You cannot review this course">
        This is your own course. Another admin needs to review it.
      </Alert>
    )
  }

  return (
    <Card className="flex flex-col gap-3 rounded-lg p-5">
      <h2 className="text-heading-md font-semibold text-ink">Decision</h2>
      <p className="text-ui-md text-ink-muted">
        Read the course below, including the assessment answers, before deciding. The expert is
        emailed with the outcome.
        {submission.suggestedProgramme ? ` The expert suggested ${placeLabel(submission.suggestedProgramme)}.` : ''}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setDecision('approve')}>
          {submission.isUpdate ? 'Approve changes' : 'Approve and publish'}
        </Button>
        <Button variant="secondary" onClick={() => setDecision('request_changes')}>
          Ask for changes
        </Button>
      </div>
      {decision ? (
        <DecisionDialog key={decision} submission={submission} decision={decision} onClose={() => setDecision(null)} />
      ) : null}
    </Card>
  )
}

function DecisionDialog({
  submission,
  decision,
  onClose,
}: {
  submission: AdminCourseSubmission
  decision: CourseDecision
  onClose: () => void
}) {
  const decide = useDecideCourseSubmission(submission.id)
  const programmes = useProgrammeOptions()
  const approving = decision === 'approve'
  const [note, setNote] = useState('')
  const [noteError, setNoteError] = useState<string>()
  const [programmeError, setProgrammeError] = useState<string>()
  const [programmeId, setProgrammeId] = useState(
    submission.currentProgramme?.id ?? submission.suggestedProgramme?.id ?? NO_PROGRAMME,
  )

  const confirm = async () => {
    const trimmed = note.trim()
    if (!approving && !trimmed) {
      setNoteError('Tell the expert what to change. They will see it.')
      return
    }
    try {
      await decide.mutateAsync({
        decision,
        ...(trimmed ? { note: trimmed } : {}),
        ...(approving ? { programmeId: programmeId === NO_PROGRAMME ? null : programmeId } : {}),
      })
      toast.success(
        approving
          ? submission.isUpdate
            ? 'Changes approved. Learners now see the new version.'
            : 'Course approved and published.'
          : 'Changes requested. The expert has been emailed.',
      )
      onClose()
    } catch (error) {
      const fields = isApiError(error) ? error.fieldErrors : undefined
      if (fields?.note) setNoteError(fields.note)
      if (fields?.programmeId) setProgrammeError(fields.programmeId)
      if (!fields?.note && !fields?.programmeId) {
        toast.error(errorMessage(error, 'We could not save the decision. Please try again.'))
      }
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !decide.isPending) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {approving ? (submission.isUpdate ? 'Approve these changes?' : 'Approve and publish?') : 'Ask for changes'}
          </DialogTitle>
          <DialogDescription>
            {approving
              ? submission.isUpdate
                ? 'Learners see the new version straight away.'
                : 'The course appears in the catalogue straight away and learners can enrol for free.'
              : 'The expert can edit the course again and send it back.'}
          </DialogDescription>
        </DialogHeader>
        {approving ? (
          <Field
            label="Academy and programme"
            error={programmeError}
            hint={
              submission.suggestedProgramme
                ? `The expert suggested ${placeLabel(submission.suggestedProgramme)}.`
                : 'The expert did not suggest one.'
            }
          >
            {({ invalid, ...props }) =>
              programmes.isLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Select
                  value={programmeId}
                  onValueChange={(value) => {
                    setProgrammeId(value)
                    setProgrammeError(undefined)
                  }}
                  disabled={programmes.isError}
                >
                  <SelectTrigger invalid={invalid || programmes.isError} {...props}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_PROGRAMME}>Not in a programme</SelectItem>
                    {(programmes.data ?? []).map(({ academy, programmes: list }) => (
                      <SelectGroup key={academy.id}>
                        <SelectLabel>{academy.name}</SelectLabel>
                        {list.map((programme) => (
                          <SelectItem key={programme.id} value={programme.id}>
                            {programme.title}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    ))}
                  </SelectContent>
                </Select>
              )
            }
          </Field>
        ) : null}
        <Field
          label={approving ? 'Note to the expert' : 'What should change'}
          required={!approving}
          error={noteError}
          hint={approving ? 'Optional. The expert sees this.' : 'The expert sees this.'}
        >
          {(props) => (
            <Textarea
              rows={5}
              maxLength={COURSE_LIMITS.noteMaxLength}
              value={note}
              onChange={(event) => {
                setNote(event.target.value)
                setNoteError(undefined)
              }}
              {...props}
            />
          )}
        </Field>
        <DialogFooter>
          <Button variant="secondary" disabled={decide.isPending} onClick={onClose}>
            Cancel
          </Button>
          <Button
            isLoading={decide.isPending}
            disabled={decide.isPending || (approving && programmes.isLoading)}
            onClick={() => void confirm()}
          >
            {approving ? 'Approve' : 'Send to the expert'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* Preview ------------------------------------------------------------------- */

/** The video ID from a stored YouTube link (the API stores the watch URL). */
function youtubeIdOf(link?: string): string | null {
  if (!link) return null
  try {
    const url = new URL(link)
    const id = url.hostname === 'youtu.be' ? url.pathname.slice(1) : url.searchParams.get('v')
    return id && /^[\w-]{11}$/.test(id) ? id : null
  } catch {
    return null
  }
}

function PreviewSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="flex flex-col gap-4 rounded-lg p-5 md:p-7">
      <h2 className="text-heading-md font-semibold text-ink">{title}</h2>
      {children}
    </Card>
  )
}

function CoursePreview({ content, media }: { content: CourseDraftContent; media: CourseMedia[] }) {
  const image = (id?: string) => media.find((item) => item.id === id)?.url
  const thumbnail = image(content.thumbnailMediaId)
  const hero = image(content.heroMediaId)
  const lessonCount = content.modules.reduce((total, module) => total + module.lessons.length, 0)
  const minutes = content.modules.reduce(
    (total, module) => total + module.lessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0),
    0,
  )

  return (
    <div className="flex flex-col gap-6">
      <PreviewSection title="Course details">
        <dl className="grid gap-4 text-ui-md md:grid-cols-3">
          <div>
            <dt className="text-label-sm font-semibold text-ink">Level</dt>
            <dd className="text-ink-muted">{content.level}</dd>
          </div>
          <div>
            <dt className="text-label-sm font-semibold text-ink">Category</dt>
            <dd className="text-ink-muted">{content.category || 'None'}</dd>
          </div>
          <div>
            <dt className="text-label-sm font-semibold text-ink">Length</dt>
            <dd className="text-ink-muted">
              {lessonCount} lessons · {formatDurationShort(minutes)}
            </dd>
          </div>
        </dl>
        <div className="flex flex-col gap-1">
          <p className="text-label-sm font-semibold text-ink">Summary</p>
          <p className="text-ui-md text-ink">{content.summary}</p>
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-label-sm font-semibold text-ink">About this course</p>
          <p className="text-ui-md whitespace-pre-line text-ink">{content.about}</p>
        </div>
        {thumbnail || hero ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[
              ['Card image', thumbnail],
              ['Banner image', hero],
            ].map(([label, url]) =>
              url ? (
                <figure key={label} className="flex flex-col gap-1">
                  <img src={url} alt="" className="aspect-video w-full rounded-md bg-surface-subtle object-cover" />
                  <figcaption className="text-label-sm text-ink-muted">{label}</figcaption>
                </figure>
              ) : null,
            )}
          </div>
        ) : (
          <p className="text-ui-md text-ink-muted">No images. The catalogue shows a placeholder.</p>
        )}
      </PreviewSection>

      <PreviewSection title="What learners will be able to do">
        <ul className="flex list-disc flex-col gap-1 pl-5 text-ui-md text-ink">
          {content.outcomes.map((outcome, index) => (
            <li key={index}>{outcome}</li>
          ))}
        </ul>
      </PreviewSection>

      <PreviewSection title="Modules and lessons">
        <Accordion type="multiple" className="flex flex-col gap-3">
          {content.modules.map((module, moduleIndex) => (
            <div key={module.id ?? moduleIndex} className="flex flex-col gap-2">
              <h3 className="text-ui-md font-semibold text-ink">
                Module {moduleIndex + 1}: {module.title}
              </h3>
              {module.lessons.map((lesson, lessonIndex) => {
                const videoId = lesson.type === 'video' ? youtubeIdOf(lesson.youtubeUrl) : null
                return (
                  <AccordionItem key={lesson.id ?? lessonIndex} value={`${moduleIndex}-${lessonIndex}`}>
                    <AccordionTrigger>
                      <span className="flex flex-wrap items-center gap-2 text-left">
                        <span>
                          {lessonIndex + 1}. {lesson.title}
                        </span>
                        <Badge variant="neutral" size="sm">
                          {lesson.type === 'video' ? 'Video' : 'Reading'} · {formatDurationShort(lesson.durationMinutes)}
                        </Badge>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="flex flex-col gap-4 pb-2">
                        {lesson.type === 'video' ? (
                          videoId ? (
                            <div className="flex flex-col gap-1">
                              <YouTubePlayer videoId={videoId} title={lesson.title} className="max-w-xl" />
                              <a
                                href={lesson.youtubeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-label-sm text-brand hover:underline"
                              >
                                Open on YouTube
                              </a>
                            </div>
                          ) : (
                            <p className="text-ui-md text-danger">This video lesson has no valid YouTube link.</p>
                          )
                        ) : null}
                        {lesson.body ? (
                          <LessonText text={lesson.body} />
                        ) : lesson.type === 'video' ? null : (
                          <p className="text-ui-md text-ink-muted">No text.</p>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                )
              })}
            </div>
          ))}
        </Accordion>
      </PreviewSection>

      <PreviewSection title={`Final assessment: ${content.assessment.title}`}>
        <p className="text-ui-md text-ink-muted">
          Pass mark {content.assessment.passMark}% · {content.assessment.durationMinutes} minutes ·{' '}
          {content.assessment.maxAttempts} {content.assessment.maxAttempts === 1 ? 'attempt' : 'attempts'} ·{' '}
          {content.assessment.questions.length} questions
        </p>
        <ol className="flex flex-col gap-4">
          {content.assessment.questions.map((question, index) => (
            <li key={question.id ?? index} className="flex flex-col gap-2 rounded-md border border-border p-4">
              <p className="text-ui-md font-semibold whitespace-pre-line text-ink">
                {index + 1}. {question.prompt}
              </p>
              <ul className="flex flex-col gap-1.5">
                {question.options.map((option, optionIndex) => (
                  <li
                    key={optionIndex}
                    className={option.isCorrect ? 'flex items-start gap-2 text-ui-md font-semibold text-success' : 'flex items-start gap-2 text-ui-md text-ink'}
                  >
                    {option.isCorrect ? (
                      <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0" />
                    ) : (
                      <Circle aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-muted" />
                    )}
                    <span>
                      {option.label}
                      {option.isCorrect ? <span className="sr-only"> (correct answer)</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </PreviewSection>

      {content.faqs.length ? (
        <PreviewSection title="Questions and answers">
          <dl className="flex flex-col gap-3">
            {content.faqs.map((faq, index) => (
              <div key={index} className="flex flex-col gap-1">
                <dt className="text-ui-md font-semibold text-ink">{faq.question}</dt>
                <dd className="text-ui-md whitespace-pre-line text-ink-muted">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </PreviewSection>
      ) : null}
    </div>
  )
}
