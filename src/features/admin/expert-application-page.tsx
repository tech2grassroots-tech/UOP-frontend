import { useState } from 'react'
import { ArrowLeft, ExternalLink, FileText } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import {
  useDecideExpertApplication,
  useExpertApplication,
  useExpertFileLink,
} from '@/api/queries'
import {
  EXPERT_LIMITS,
  type AdminExpertApplication,
  type AdminExpertFile,
  type ExpertDecision,
} from '@/api/types'
import { ExpertStatusBadge } from '@/components/expert'
import {
  Alert,
  Avatar,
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
  Field,
  Skeleton,
  Textarea,
  toast,
} from '@/components/ui'
import { formatDate } from '@/lib/format'
import { errorMessage, isApiError } from '@/lib/http'
import { LearnerShell } from '@/features/dashboard/learner-shell'

const FILE_LABEL = { cv: 'CV', id: 'ID document' } as const

/** One expert application, its documents and the decision. Admins only. */
export function ExpertApplicationPage() {
  const { applicationId = '' } = useParams()
  const application = useExpertApplication(applicationId)

  return (
    <LearnerShell>
      <div className="flex flex-col gap-6">
        <div>
          <Button asChild variant="link" size="sm">
            <Link to="/admin/expert-applications">
              <ArrowLeft aria-hidden className="size-4" />
              All applications
            </Link>
          </Button>
        </div>

        {application.isLoading ? (
          <div className="flex flex-col gap-4">
            <Skeleton className="h-10 w-72" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : application.isError || !application.data ? (
          <ErrorState
            title={
              isApiError(application.error) && application.error.status === 404
                ? 'Application not found'
                : 'We could not load this application'
            }
            error={application.error}
            onRetry={() => void application.refetch()}
          />
        ) : (
          <ApplicationDetail application={application.data} />
        )}
      </div>
    </LearnerShell>
  )
}

function ApplicationDetail({ application }: { application: AdminExpertApplication }) {
  const { applicant } = application

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar src={applicant.avatarUrl} name={applicant.name} size="lg" />
          <div className="min-w-0">
            <h1 className="text-heading-page font-bold text-ink wrap-break-word">{applicant.name}</h1>
            <p className="text-ui-md text-ink-muted">{applicant.email}</p>
            {applicant.headline ? (
              <p className="text-ui-md text-ink-muted">{applicant.headline}</p>
            ) : null}
          </div>
        </div>
        <ExpertStatusBadge status={application.status} />
      </header>

      <DecisionPanel application={application} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="flex flex-col gap-5 rounded-lg p-5 md:p-7 lg:col-span-2">
          <section className="flex flex-col gap-2">
            <h2 className="text-heading-md font-semibold text-ink">About</h2>
            <p className="text-ui-md whitespace-pre-line text-ink wrap-break-word">{application.bio}</p>
          </section>
          <section className="flex flex-col gap-2">
            <h2 className="text-label-sm font-semibold text-ink">Areas of expertise</h2>
            <div className="flex flex-wrap gap-2">
              {application.expertise.map((area) => (
                <Badge key={area} variant="neutral" className="text-ink">
                  {area}
                </Badge>
              ))}
            </div>
          </section>
          <section className="flex flex-col gap-2">
            <h2 className="text-label-sm font-semibold text-ink">Links</h2>
            {application.links.length ? (
              <ul className="flex flex-col gap-1">
                {application.links.map((link) => (
                  <li key={link}>
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="inline-flex items-center gap-1 text-ui-md break-all text-brand hover:underline"
                    >
                      {link}
                      <ExternalLink aria-hidden className="size-3.5 shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-ui-md text-ink-muted">No links given.</p>
            )}
          </section>
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-4 rounded-lg p-5">
            <h2 className="text-heading-md font-semibold text-ink">Documents</h2>
            <p className="text-label-sm text-ink-muted">
              Each opening is recorded. Download links last 5 minutes.
            </p>
            <ul className="flex flex-col gap-3">
              {application.files.map((file) => (
                <DocumentRow key={file.id} applicationId={application.id} file={file} />
              ))}
            </ul>
          </Card>

          <Card className="flex flex-col gap-3 rounded-lg p-5">
            <h2 className="text-heading-md font-semibold text-ink">History</h2>
            <dl className="flex flex-col gap-2 text-ui-md">
              <HistoryItem label="Submitted" value={formatDate(application.submittedAt)} />
              {application.decidedAt ? (
                <HistoryItem
                  label="Last decision"
                  value={`${formatDate(application.decidedAt)}${
                    application.decidedBy ? ` by ${application.decidedBy.name}` : ''
                  }`}
                />
              ) : null}
              {application.idVerifiedAt ? (
                <HistoryItem
                  label="ID checked"
                  value={`${formatDate(application.idVerifiedAt)}${
                    application.idVerifiedBy ? ` by ${application.idVerifiedBy.name}` : ''
                  }`}
                />
              ) : null}
              {application.changesDueAt ? (
                <HistoryItem label="Changes due" value={formatDate(application.changesDueAt)} />
              ) : null}
            </dl>
            {application.decisionNote ? (
              <div className="flex flex-col gap-1 border-t border-border pt-3">
                <p className="text-label-sm font-semibold text-ink">Note sent to the applicant</p>
                <p className="text-ui-md whitespace-pre-line text-ink-muted wrap-break-word">
                  {application.decisionNote}
                </p>
              </div>
            ) : null}
          </Card>
        </div>
      </div>
    </>
  )
}

function HistoryItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-label-sm text-ink-muted">{label}</dt>
      <dd className="text-ink">{value}</dd>
    </div>
  )
}

function DocumentRow({ applicationId, file }: { applicationId: string; file: AdminExpertFile }) {
  const link = useExpertFileLink(applicationId)

  const open = async () => {
    try {
      const { url } = await link.mutateAsync(file.id)
      // The link downloads the file; it is short-lived and never stored.
      window.location.assign(url)
    } catch (error) {
      toast.error(errorMessage(error, 'We could not open this document. Please try again.'))
    }
  }

  return (
    <li className="flex items-start gap-3">
      <FileText aria-hidden className="mt-0.5 size-5 shrink-0 text-ink-muted" />
      <div className="min-w-0 flex-1">
        <p className="text-ui-md font-semibold text-ink">{FILE_LABEL[file.kind]}</p>
        <p className="text-label-sm text-ink-muted break-all">{file.fileName}</p>
        <p className="text-label-xs text-ink-muted">
          {file.available
            ? `Opened ${file.viewCount} ${file.viewCount === 1 ? 'time' : 'times'}`
            : `Deleted${file.deletedAt ? ` ${formatDate(file.deletedAt)}` : ''} under the retention rules`}
        </p>
      </div>
      {file.available ? (
        <Button
          variant="secondary"
          size="sm"
          isLoading={link.isPending}
          disabled={link.isPending}
          onClick={() => void open()}
        >
          Open
        </Button>
      ) : null}
    </li>
  )
}

/* Decision ---------------------------------------------------------------- */

const DECISIONS: Record<
  ExpertDecision,
  { button: string; title: string; description: string; confirm: string; noteRequired: boolean }
> = {
  approve: {
    button: 'Approve',
    title: 'Approve this application?',
    description:
      'The applicant becomes a UOP expert straight away and we email them. Their ID document is deleted after 30 days; the CV is kept.',
    confirm: 'Approve',
    noteRequired: false,
  },
  request_changes: {
    button: 'Ask for changes',
    title: 'Ask for changes',
    description:
      'The applicant sees your note and has 60 days to update and resubmit. We email them your note.',
    confirm: 'Send request',
    noteRequired: true,
  },
  reject: {
    button: 'Turn down',
    title: 'Turn down this application?',
    description:
      'The applicant sees your reason and can apply again after 7 days. Their documents are deleted after 30 days.',
    confirm: 'Turn down',
    noteRequired: true,
  },
}

function DecisionPanel({ application }: { application: AdminExpertApplication }) {
  const [decision, setDecision] = useState<ExpertDecision | null>(null)

  if (!application.canDecide) {
    if (application.status !== 'submitted') return null
    return (
      <Alert title="You cannot decide this application">
        This is your own application. Another admin needs to review it.
      </Alert>
    )
  }

  return (
    <Card className="flex flex-col gap-3 rounded-lg p-5">
      <h2 className="text-heading-md font-semibold text-ink">Decision</h2>
      <p className="text-ui-md text-ink-muted">
        Check the documents before deciding. The applicant is emailed with the outcome.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={() => setDecision('approve')}>{DECISIONS.approve.button}</Button>
        <Button variant="secondary" onClick={() => setDecision('request_changes')}>
          {DECISIONS.request_changes.button}
        </Button>
        <Button variant="secondary" onClick={() => setDecision('reject')}>
          {DECISIONS.reject.button}
        </Button>
      </div>
      {decision ? (
        <DecisionDialog
          key={decision}
          applicationId={application.id}
          decision={decision}
          onClose={() => setDecision(null)}
        />
      ) : null}
    </Card>
  )
}

function DecisionDialog({
  applicationId,
  decision,
  onClose,
}: {
  applicationId: string
  decision: ExpertDecision
  onClose: () => void
}) {
  const decide = useDecideExpertApplication(applicationId)
  const copy = DECISIONS[decision]
  const [note, setNote] = useState('')
  const [noteError, setNoteError] = useState<string>()

  const confirm = async () => {
    const trimmed = note.trim()
    if (copy.noteRequired && !trimmed) {
      setNoteError(
        decision === 'reject'
          ? 'Give the applicant a reason. They will see it.'
          : 'Tell the applicant what to change. They will see it.',
      )
      return
    }
    try {
      await decide.mutateAsync({ decision, ...(trimmed ? { note: trimmed } : {}) })
      toast.success(
        decision === 'approve'
          ? 'Application approved.'
          : decision === 'reject'
            ? 'Application turned down.'
            : 'Changes requested.',
      )
      onClose()
    } catch (error) {
      const fieldMessage = isApiError(error) ? error.fieldErrors?.note : undefined
      if (fieldMessage) setNoteError(fieldMessage)
      else toast.error(errorMessage(error, 'We could not save the decision. Please try again.'))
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
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription>{copy.description}</DialogDescription>
        </DialogHeader>
        <Field
          label={
            decision === 'reject'
              ? 'Reason'
              : decision === 'request_changes'
                ? 'What should change'
                : 'Note to the applicant'
          }
          required={copy.noteRequired}
          error={noteError}
          hint={copy.noteRequired ? 'The applicant sees this.' : 'Optional. The applicant sees this.'}
        >
          {(props) => (
            <Textarea
              rows={5}
              maxLength={EXPERT_LIMITS.noteMaxLength}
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
            variant={decision === 'reject' ? 'destructive' : 'primary'}
            isLoading={decide.isPending}
            disabled={decide.isPending}
            onClick={() => void confirm()}
          >
            {copy.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
