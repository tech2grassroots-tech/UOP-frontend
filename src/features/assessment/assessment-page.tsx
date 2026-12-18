import { AlertTriangle, ArrowLeft, ArrowRight, Award, Check, Clock, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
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
  ErrorState,
  IconBox,
  Progress,
  ProgressRing,
  RadioGroup,
  RadioGroupItem,
  Separator,
  Skeleton,
  SkeletonText,
} from '@/components/ui'
import { SiteHeader } from '@/components/layout'
import { cn } from '@/lib/cn'
import { errorMessage, isApiError } from '@/lib/http'
import { formatDurationShort } from '@/lib/format'
import { useAssessment, useSubmitAssessment } from '@/api/queries'
import type { Assessment, AssessmentResult } from '@/api/types'

type Phase = 'intro' | 'quiz' | 'result'

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-surface-subtle">
      <SiteHeader showSearch={false} />
      <div className="mx-auto max-w-[760px] px-6 py-8">{children}</div>
    </div>
  )
}

function Intro({
  assessment,
  onStart,
}: {
  assessment: Assessment
  onStart: () => void
}) {
  const remaining = assessment.maxAttempts - assessment.attemptsUsed
  const facts = [
    { icon: Clock, label: 'Time limit', value: formatDurationShort(assessment.durationMinutes) },
    { icon: Check, label: 'Pass mark', value: `${assessment.passMark}%` },
    { icon: AlertTriangle, label: 'Attempts left', value: `${remaining} of ${assessment.maxAttempts}` },
  ]

  return (
    <Card className="p-6">
      <Badge variant="neutral" size="sm">
        {assessment.courseTitle}
      </Badge>
      <h1 className="pt-3 text-heading-lg font-semibold text-ink">{assessment.title}</h1>
      <p className="pt-2 text-ui-md text-ink-muted">
        {assessment.questions.length} questions. You can move between questions freely and change
        an answer until you submit.
      </p>

      <dl className="grid gap-4 pt-6 sm:grid-cols-3">
        {facts.map((fact) => (
          <div key={fact.label} className="flex items-center gap-3">
            <IconBox size="sm" tone="subtle">
              <fact.icon aria-hidden strokeWidth={1.5} />
            </IconBox>
            <div>
              <dt className="text-label-xs text-ink-muted">{fact.label}</dt>
              <dd className="text-ui-md font-semibold text-ink">{fact.value}</dd>
            </div>
          </div>
        ))}
      </dl>

      {assessment.passed ? (
  <div className="pt-6">
    <Alert variant="info" title="Assessment already passed">
      You have already passed this assessment. You cannot take it again.
    </Alert>
    <div className="pt-4">
      <Button asChild>
        <Link to="/certificates">
          <Award aria-hidden />
          View certificates
        </Link>
      </Button>
    </div>
  </div>
) : remaining <= 0 ? (
  <div className="pt-6">
    <Alert variant="danger" title="No attempts left">
      You have used all your {assessment.maxAttempts} attempts. Contact your mentor to request a
      reset.
    </Alert>
  </div>
) : (
  <div className="flex flex-wrap gap-3 pt-6">
    <Button onClick={onStart}>Start assessment</Button>
    <Button asChild variant="secondary">
      <Link to={`/courses/${assessment.courseSlug}`}>Back to course</Link>
    </Button>
  </div>
)}
    </Card>
  )
}

function Quiz({
  assessment,
  answers,
  setAnswers,
  onSubmit,
  isSubmitting,
  errorMessage,
}: {
  assessment: Assessment
  answers: Record<string, string>
  setAnswers: React.Dispatch<React.SetStateAction<Record<string, string>>>
  onSubmit: () => void
  errorMessage: string | null
  isSubmitting: boolean
}) {
  const [index, setIndex] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)

  const question = assessment.questions[index]
  const answeredCount = Object.keys(answers).length
  const total = assessment.questions.length
  const unanswered = total - answeredCount
  const isLast = index === total - 1

  return (
    <div className="flex flex-col gap-5">
      {errorMessage ? (
  <Alert variant="danger" title="Submission failed">
    {errorMessage}
  </Alert>
) : null}
      <Card className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-label-sm font-semibold text-ink">
            Question {index + 1} of {total}
          </p>
          <p className="text-label-sm text-ink-muted">{answeredCount} answered</p>
        </div>
        <Progress className="pt-3" value={(answeredCount / total) * 100} />

        <nav aria-label="Questions" className="flex flex-wrap gap-2 pt-4">
          {assessment.questions.map((item, itemIndex) => {
            const answered = Boolean(answers[item.id])
            const current = itemIndex === index
            return (
              <button
                key={item.id}
                type="button"
                aria-current={current ? 'step' : undefined}
                aria-label={`Question ${itemIndex + 1}${answered ? ', answered' : ', not answered'}`}
                onClick={() => setIndex(itemIndex)}
                className={cn(
                  'size-9 rounded-sm border text-label-sm font-semibold transition-colors',
                  current
                    ? 'border-brand bg-brand text-on-brand'
                    : answered
                      ? 'border-brand bg-brand-subtle text-brand'
                      : 'border-border bg-surface text-ink-muted hover:bg-surface-subtle',
                )}
              >
                {itemIndex + 1}
              </button>
            )
          })}
        </nav>
      </Card>

      <Card className="p-6">
        <fieldset>
          <legend className="text-heading-md font-semibold text-ink">{question.prompt}</legend>
          <RadioGroup
            className="pt-5"
            value={answers[question.id] ?? ''}
            onValueChange={(value) =>
              setAnswers((previous) => ({ ...previous, [question.id]: value }))
            }
          >
            {question.options.map((option) => {
              const selected = answers[question.id] === option.id
              return (
                <label
                  key={option.id}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-sm border p-4 transition-colors',
                    selected
                      ? 'border-brand bg-brand-subtle'
                      : 'border-border hover:bg-surface-subtle',
                  )}
                >
                  <RadioGroupItem value={option.id} />
                  <span className="text-ui-md text-ink">{option.label}</span>
                </label>
              )
            })}
          </RadioGroup>
        </fieldset>

        <Separator className="my-6" />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="secondary"
            disabled={index === 0}
            onClick={() => setIndex((value) => value - 1)}
          >
            <ArrowLeft aria-hidden />
            Previous
          </Button>

          {isLast ? (
            <Button onClick={() => setConfirmOpen(true)} isLoading={isSubmitting}>
              Submit assessment
            </Button>
          ) : (
            <Button onClick={() => setIndex((value) => value + 1)}>
              Next
              <ArrowRight aria-hidden />
            </Button>
          )}
        </div>
      </Card>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit assessment?</DialogTitle>
            <DialogDescription>
              {unanswered > 0
                ? `You have ${unanswered} unanswered ${unanswered === 1 ? 'question' : 'questions'}. Unanswered questions are marked wrong.`
                : 'You have answered every question. You cannot change your answers after submitting.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Keep answering
            </Button>
            <Button
              onClick={() => {
                setConfirmOpen(false)
                onSubmit()
              }}
            >
              Submit
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Result({
  assessment,
  result,
  onRetry,
}: {
  assessment: Assessment
  result: AssessmentResult
  onRetry: () => void
}) {
  const attemptsLeft = result.maxAttempts - result.attempt

  return (
    <div className="flex flex-col gap-5">
      <Card className="flex flex-col items-center gap-4 p-8 text-center">
        <ProgressRing value={result.score} size={112} strokeWidth={8}>
          <span className="text-heading-lg font-bold text-ink">{result.score}%</span>
        </ProgressRing>

        <div>
          <h1 className="text-heading-lg font-semibold text-ink">
            {result.passed ? 'You passed' : 'Not a pass this time'}
          </h1>
          <p className="pt-1 text-ui-md text-ink-muted">
            {result.correctCount} of {result.questionCount} correct. The pass mark is{' '}
            {result.passMark}%.
          </p>
        </div>

        <Badge variant={result.passed ? 'success' : 'danger'}>
          Attempt {result.attempt} of {result.maxAttempts}
        </Badge>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {result.passed ? (
            <Button asChild>
              <Link to={result.certificateId ? `/certificates/${result.certificateId}` : '/certificates'}>
                <Award aria-hidden />
                View certificate
              </Link>
            </Button>
          ) : attemptsLeft > 0 ? (
            <Button onClick={onRetry}>
              Try again ({attemptsLeft} {attemptsLeft === 1 ? 'attempt' : 'attempts'} left)
            </Button>
          ) : null}

          <Button asChild variant="secondary">
            <Link to={`/courses/${assessment.courseSlug}`}>Back to course</Link>
          </Button>
        </div>
      </Card>

      {!result.passed && attemptsLeft > 0 ? (
        <Alert variant="info" title="Answers stay hidden for now">
          You still have attempts left, so the breakdown is released once you pass or use your last
          attempt. Revisit the modules and try again.
        </Alert>
      ) : null}

      {result.outcomes ? (
        <Card className="divide-y divide-border">
          <div className="p-5">
            <h2 className="text-heading-md font-semibold text-ink">Your answers</h2>
          </div>
          {result.outcomes.map((outcome, index) => {
            const question = assessment.questions.find((item) => item.id === outcome.questionId)
            const selected = question?.options.find((item) => item.id === outcome.selectedOptionId)
            const correct = question?.options.find((item) => item.id === outcome.correctOptionId)
            return (
              <div key={outcome.questionId} className="flex gap-4 p-5">
                <span
                  className={cn(
                    'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full',
                    outcome.isCorrect
                      ? 'bg-success-tint text-success'
                      : 'bg-danger-tint text-danger-dark',
                  )}
                >
                  {outcome.isCorrect ? (
                    <Check aria-hidden className="size-3.5" strokeWidth={3} />
                  ) : (
                    <X aria-hidden className="size-3.5" strokeWidth={3} />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-ui-md font-semibold text-ink">
                    {index + 1}. {outcome.prompt}
                  </p>
                  <p className="pt-1.5 text-ui-md text-ink-muted">
                    Your answer: {selected?.label ?? 'Not answered'}
                  </p>
                  {!outcome.isCorrect ? (
                    <p className="pt-1 text-ui-md text-success">Correct answer: {correct?.label}</p>
                  ) : null}
                </div>
              </div>
            )
          })}
        </Card>
      ) : null}
    </div>
  )
}

export function AssessmentPage() {
  const { slug = '' } = useParams()
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [phase, setPhase] = useState<Phase>('intro')
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [result, setResult] = useState<AssessmentResult | null>(null)

  const { data: assessment, isLoading, isError, error, refetch } = useAssessment(slug)
  const submit = useSubmitAssessment(slug)

  const startFresh = () => {
  submit.reset()
  setSubmissionError(null)
  setAnswers({})
  setResult(null)
  setPhase('quiz')
}

  if (isLoading) {
    return (
      <Frame>
        <Card className="flex flex-col gap-4 p-6">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-8 w-72" />
          <SkeletonText lines={2} />
          <Skeleton className="h-11 w-44" />
        </Card>
      </Frame>
    )
  }

  if (isError || !assessment) {
    return (
      <Frame>
        <ErrorState
          title="We could not load this assessment"
          error={error}
          onRetry={() => void refetch()}
        />
      </Frame>
    )
  }

  return (
    <Frame>
      {phase === 'intro' ? (
        <Intro assessment={assessment} onStart={startFresh} />
      ) : phase === 'result' && result ? (
        <Result assessment={assessment} result={result} onRetry={startFresh} />
      ) : (
        <Quiz
  assessment={assessment}
  answers={answers}
  setAnswers={setAnswers}
  isSubmitting={submit.isPending}
  errorMessage={submissionError}
  onSubmit={() => {
    setSubmissionError(null)

    submit.mutate(
      { assessmentId: assessment.id, answers },
      {
        onSuccess: (data) => {
          setResult(data)
          setPhase('result')
          window.scrollTo({ top: 0 })
        },
        onError: (error) => {
          setSubmissionError(
            errorMessage(error, 'Your submission could not be completed. Please try again.'),
          )
          // 409: passed already or out of attempts. Refresh the counts the intro shows.
          if (isApiError(error) && error.status === 409) void refetch()
        },
      },
    )
  }}
/>
      )}
    </Frame>
  )
}
