import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { BadgeCheck, Clock, ExternalLink } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { z } from 'zod'
import {
  useMyExpertApplication,
  useResubmitExpertApplication,
  useSubmitExpertApplication,
  useUploadExpertFile,
  useWithdrawExpertApplication,
} from '@/api/queries'
import {
  EXPERT_LIMITS,
  type ExpertApplication,
  type ExpertApplicationFile,
  type ExpertFileKind,
  type MyExpertApplication,
} from '@/api/types'
import { ExpertStatusBadge } from '@/components/expert'
import {
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  ErrorState,
  Field,
  FileInput,
  Input,
  Label,
  Skeleton,
  Textarea,
  toast,
} from '@/components/ui'
import { formatDate } from '@/lib/format'
import { errorMessage, isApiError } from '@/lib/http'
import { LearnerShell } from '@/features/dashboard/learner-shell'

/* Parsing and validation, mirroring the API ------------------------------- */

/** Comma list to array: trimmed, blanks dropped. */
const splitList = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

/** One link per line (spaces and commas also separate). */
const splitLinks = (value: string) =>
  value
    .split(/[\s,]+/)
    .map((item) => item.trim())
    .filter(Boolean)

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

const schema = z.object({
  bio: z
    .string()
    .trim()
    .min(1, 'Tell us about yourself.')
    .max(EXPERT_LIMITS.bioMaxLength, 'Maximum 1,000 characters.'),
  expertiseText: z.string().superRefine((value, context) => {
    const items = splitList(value)
    const issue = (message: string) => context.addIssue({ code: 'custom', message })
    if (!items.length) issue('Add at least one area of expertise.')
    if (items.length > EXPERT_LIMITS.maxExpertise) issue('List up to 5 areas of expertise.')
    if (items.some((item) => item.length > EXPERT_LIMITS.expertiseMaxLength)) {
      issue('Keep each area to 50 characters or fewer.')
    }
    if (new Set(items.map((item) => item.toLowerCase())).size !== items.length) {
      issue('Each area should appear only once.')
    }
  }),
  linksText: z.string().superRefine((value, context) => {
    const items = splitLinks(value)
    const issue = (message: string) => context.addIssue({ code: 'custom', message })
    if (items.length > EXPERT_LIMITS.maxLinks) issue('Add up to 5 links.')
    if (items.some((item) => !isHttpUrl(item) || item.length > 2048)) {
      issue('Each link must be a full address starting with https:// or http://.')
    }
    if (new Set(items).size !== items.length) issue('Each link should appear only once.')
  }),
  consent: z.boolean().refine(Boolean, 'Confirm that you have read how we use your documents.'),
})

type FormValues = z.infer<typeof schema>

/** API field names to form field names, for errors the server returns. */
const SERVER_FIELDS: Record<string, keyof FormValues> = {
  bio: 'bio',
  expertise: 'expertiseText',
  links: 'linksText',
  consent: 'consent',
}

/* Page -------------------------------------------------------------------- */

/**
 * Apply to become a UOP expert, and follow the application through review.
 * Built from the UI kit: the design file has no screen for this yet.
 */
export function BecomeExpertPage() {
  const mine = useMyExpertApplication()

  return (
    <LearnerShell>
      <div className="flex flex-col gap-6">
        <header>
          <h1 className="text-heading-page font-bold text-ink">Become an expert</h1>
          <p className="pt-1 text-body-lg text-ink-muted">
            Share your knowledge with UOP learners. Tell us about your experience and our team
            will review your application.
          </p>
        </header>

        {mine.isLoading ? (
          <Card className="flex flex-col gap-5 rounded-lg p-5 md:p-7">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-11 w-44" />
          </Card>
        ) : mine.isError || !mine.data ? (
          <ErrorState
            title="We could not load your application"
            error={mine.error}
            onRetry={() => void mine.refetch()}
          />
        ) : (
          <ApplicationState state={mine.data} />
        )}
      </div>
    </LearnerShell>
  )
}

function ApplicationState({ state }: { state: MyExpertApplication }) {
  const application = state.application

  if (state.isExpert) {
    return (
      <Card className="flex flex-col gap-4 rounded-lg p-5 md:p-7">
        <div className="flex items-center gap-3">
          <BadgeCheck aria-hidden className="size-6 text-success" />
          <h2 className="text-heading-md font-semibold text-ink">You are a UOP expert</h2>
        </div>
        {application?.status === 'approved' && application.decisionNote ? (
          <p className="text-ui-md whitespace-pre-line text-ink-muted">{application.decisionNote}</p>
        ) : null}
        <p className="text-ui-md text-ink-muted">
          You can write courses for UOP learners. Our team reviews each course before it is
          published.
        </p>
        <div>
          <Button asChild size="sm">
            <Link to="/teach">Go to my courses</Link>
          </Button>
        </div>
      </Card>
    )
  }

  if (application?.status === 'submitted') {
    return (
      <Card className="flex flex-col gap-5 rounded-lg p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Clock aria-hidden className="size-6 text-brand" />
            <h2 className="text-heading-md font-semibold text-ink">Your application is with our team</h2>
          </div>
          <ExpertStatusBadge status={application.status} />
        </div>
        <p className="text-ui-md text-ink-muted">
          Submitted {formatDate(application.submittedAt)}. We will email you when there is a
          decision. While it waits for review, it cannot be changed.
        </p>
        <ApplicationSummary application={application} />
        <div className="border-t border-border pt-5">
          <WithdrawButton />
        </div>
      </Card>
    )
  }

  if (application?.status === 'changes_requested') {
    return (
      <div className="flex flex-col gap-6">
        <Alert variant="danger" title="Our team asked for changes">
          <p className="whitespace-pre-line">{application.decisionNote}</p>
          {application.changesDueAt ? (
            <p className="pt-2">
              Please update and resubmit by {formatDate(application.changesDueAt)}. After that
              date the application closes and you would need to apply again.
            </p>
          ) : null}
        </Alert>
        <ApplicationForm mode="resubmit" application={application} />
        <div>
          <WithdrawButton />
        </div>
      </div>
    )
  }

  if (!state.canApply && application?.status === 'rejected') {
    return (
      <Card className="flex flex-col gap-4 rounded-lg p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-heading-md font-semibold text-ink">Your application was not approved</h2>
          <ExpertStatusBadge status={application.status} />
        </div>
        {application.decisionNote ? (
          <div className="flex flex-col gap-1">
            <p className="text-label-sm font-semibold text-ink">Reason</p>
            <p className="text-ui-md whitespace-pre-line text-ink-muted">{application.decisionNote}</p>
          </div>
        ) : null}
        {state.reapplyAfter ? (
          <p className="text-ui-md text-ink">
            You can apply again from {formatDate(state.reapplyAfter)}.
          </p>
        ) : null}
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      {application && ['rejected', 'withdrawn', 'expired'].includes(application.status) ? (
        <Alert title="You can apply again">
          Your previous application ({formatDate(application.submittedAt)}) was{' '}
          {application.status === 'rejected'
            ? 'not approved'
            : application.status === 'withdrawn'
              ? 'withdrawn'
              : 'closed because the requested changes were not sent in time'}
          . Start a new one below.
        </Alert>
      ) : null}
      <ApplicationForm mode="new" />
    </div>
  )
}

/* Form -------------------------------------------------------------------- */

function ApplicationForm({
  mode,
  application,
}: {
  mode: 'new' | 'resubmit'
  application?: ExpertApplication
}) {
  const submit = useSubmitExpertApplication()
  const resubmit = useResubmitExpertApplication()
  const isSaving = submit.isPending || resubmit.isPending
  const current = (kind: ExpertFileKind) => application?.files.find((file) => file.kind === kind)

  // Newly uploaded files. In resubmit mode, an empty slot keeps the current file.
  const [uploads, setUploads] = useState<Partial<Record<ExpertFileKind, ExpertApplicationFile>>>({})
  const [fileErrors, setFileErrors] = useState<Partial<Record<ExpertFileKind, string>>>({})

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      bio: application?.bio ?? '',
      expertiseText: application?.expertise.join(', ') ?? '',
      linksText: application?.links.join('\n') ?? '',
      consent: false,
    },
  })

  const save = async (values: FormValues) => {
    const missing: Partial<Record<ExpertFileKind, string>> = {}
    if (mode === 'new' && !uploads.cv) missing.cv = 'Upload your CV.'
    if (mode === 'new' && !uploads.id) missing.id = 'Upload your ID.'
    if (Object.keys(missing).length) {
      setFileErrors((existing) => ({ ...existing, ...missing }))
      return
    }

    const fields = {
      bio: values.bio,
      expertise: splitList(values.expertiseText),
      links: splitLinks(values.linksText),
      consent: true as const,
    }
    try {
      if (mode === 'new') {
        await submit.mutateAsync({ ...fields, cvFileId: uploads.cv!.id, idFileId: uploads.id!.id })
        toast.success('Application sent. We will email you when there is a decision.')
      } else {
        await resubmit.mutateAsync({
          ...fields,
          ...(uploads.cv ? { cvFileId: uploads.cv.id } : {}),
          ...(uploads.id ? { idFileId: uploads.id.id } : {}),
        })
        toast.success('Changes sent. Our team will review your application again.')
      }
    } catch (error) {
      const fieldErrors = isApiError(error) ? error.fieldErrors : undefined
      let shown = false
      for (const [apiField, message] of Object.entries(fieldErrors ?? {})) {
        if (SERVER_FIELDS[apiField]) {
          setError(SERVER_FIELDS[apiField], { message })
          shown = true
        } else if (apiField === 'cvFileId' || apiField === 'idFileId') {
          const kind = apiField === 'cvFileId' ? 'cv' : 'id'
          setFileErrors((existing) => ({ ...existing, [kind]: message }))
          setUploads((existing) => ({ ...existing, [kind]: undefined }))
          shown = true
        }
      }
      if (!shown) toast.error(errorMessage(error, 'We could not send your application. Please try again.'))
    }
  }

  return (
    <Card className="rounded-lg p-5 md:p-7">
      <div className="mb-6">
        <h2 className="text-heading-md font-semibold text-ink">
          {mode === 'new' ? 'Your application' : 'Update your application'}
        </h2>
        <p className="mt-1 text-ui-md text-ink-muted">
          Fields marked * are required. Your CV and ID are seen only by UOP admins.
        </p>
      </div>

      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={handleSubmit((values) => void save(values))}
      >
        <Field
          label="About you"
          required
          error={errors.bio?.message}
          hint="Your experience, what you teach or practise, and who you have helped. Up to 1,000 characters."
        >
          {(props) => (
            <Textarea
              rows={6}
              maxLength={EXPERT_LIMITS.bioMaxLength}
              {...register('bio')}
              {...props}
            />
          )}
        </Field>

        <Field
          label="Areas of expertise"
          required
          error={errors.expertiseText?.message}
          hint="Separate each area with a comma. Up to 5."
        >
          {(props) => (
            <Input
              placeholder="e.g. Product design, UX research"
              {...register('expertiseText')}
              {...props}
            />
          )}
        </Field>

        <Field
          label="Links"
          error={errors.linksText?.message}
          hint="Optional. Portfolio, LinkedIn, published work. One per line, up to 5."
        >
          {(props) => (
            <Textarea
              rows={3}
              placeholder="https://"
              {...register('linksText')}
              {...props}
            />
          )}
        </Field>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <DocumentField
            kind="cv"
            label="CV"
            required={mode === 'new'}
            accept="application/pdf,.pdf"
            buttonLabel="Choose PDF"
            hint={
              mode === 'resubmit'
                ? 'PDF, up to 10 MB. Leave empty to keep your current CV.'
                : 'PDF, up to 10 MB.'
            }
            current={current('cv')}
            uploaded={uploads.cv}
            error={fileErrors.cv}
            onUploaded={(file) => {
              setUploads((existing) => ({ ...existing, cv: file }))
              setFileErrors((existing) => ({ ...existing, cv: undefined }))
            }}
            onError={(message) => setFileErrors((existing) => ({ ...existing, cv: message }))}
          />
          <DocumentField
            kind="id"
            label="ID document"
            required={mode === 'new'}
            accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
            buttonLabel="Choose file"
            hint={
              mode === 'resubmit'
                ? 'Passport, national ID or driving licence. PDF, JPEG or PNG, up to 10 MB. Leave empty to keep the current one.'
                : 'Passport, national ID or driving licence. PDF, JPEG or PNG, up to 10 MB.'
            }
            current={current('id')}
            uploaded={uploads.id}
            error={fileErrors.id}
            onUploaded={(file) => {
              setUploads((existing) => ({ ...existing, id: file }))
              setFileErrors((existing) => ({ ...existing, id: undefined }))
            }}
            onError={(message) => setFileErrors((existing) => ({ ...existing, id: message }))}
          />
        </div>

        {/* PLACEHOLDER COPY: to be replaced with text approved by legal review. */}
        <div className="flex flex-col gap-1 rounded-md bg-surface-subtle p-4">
          <div className="flex items-start gap-3">
            <Controller
              control={control}
              name="consent"
              render={({ field }) => (
                <Checkbox
                  id="expert-consent"
                  className="mt-0.5"
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  onBlur={field.onBlur}
                  aria-invalid={errors.consent ? true : undefined}
                  aria-describedby={errors.consent ? 'expert-consent-error' : undefined}
                />
              )}
            />
            <Label htmlFor="expert-consent" className="text-ui-md font-normal text-ink">
              I confirm the information I have given is accurate. I understand that UOP uses my CV
              and ID only to review this application, that only UOP admins can see them, and that
              my ID document is deleted 30 days after a decision.
            </Label>
          </div>
          {errors.consent ? (
            <p id="expert-consent-error" role="alert" className="pl-7 text-label-sm text-danger">
              {errors.consent.message}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
          <Button type="submit" isLoading={isSaving} disabled={isSaving}>
            {mode === 'new' ? 'Send application' : 'Send changes'}
          </Button>
        </div>
      </form>
    </Card>
  )
}

/** Uploads straight away when a file is chosen, so submitting is quick. */
function DocumentField({
  kind,
  label,
  required,
  accept,
  buttonLabel,
  hint,
  current,
  uploaded,
  error,
  onUploaded,
  onError,
}: {
  kind: ExpertFileKind
  label: string
  required: boolean
  accept: string
  buttonLabel: string
  hint: string
  current?: ExpertApplicationFile
  uploaded?: ExpertApplicationFile
  error?: string
  onUploaded: (file: ExpertApplicationFile) => void
  onError: (message: string) => void
}) {
  const upload = useUploadExpertFile()

  const choose = async (file: File | null) => {
    if (!file) return
    if (file.size > EXPERT_LIMITS.maxFileBytes) {
      onError('Files must be 10 MB or smaller.')
      return
    }
    try {
      onUploaded(await upload.mutateAsync({ kind, file }))
    } catch (uploadError) {
      const fieldMessage = isApiError(uploadError) ? uploadError.fieldErrors?.file : undefined
      onError(fieldMessage ?? errorMessage(uploadError, 'The upload failed. Please try again.'))
    }
  }

  const fileName = uploaded?.fileName ?? (current ? `${current.fileName} (current)` : undefined)

  return (
    <Field label={label} required={required} error={error} hint={hint}>
      {(props) => (
        <FileInput
          accept={accept}
          buttonLabel={buttonLabel}
          fileName={fileName}
          isUploading={upload.isPending}
          onFileSelect={(file) => void choose(file)}
          {...props}
        />
      )}
    </Field>
  )
}

/* Pieces ------------------------------------------------------------------ */

function ApplicationSummary({ application }: { application: ExpertApplication }) {
  return (
    <dl className="grid gap-4 text-ui-md">
      <div className="flex flex-col gap-1">
        <dt className="text-label-sm font-semibold text-ink">Areas of expertise</dt>
        <dd className="flex flex-wrap gap-2">
          {application.expertise.map((area) => (
            <Badge key={area} variant="neutral" className="text-ink">
              {area}
            </Badge>
          ))}
        </dd>
      </div>
      {application.links.length ? (
        <div className="flex flex-col gap-1">
          <dt className="text-label-sm font-semibold text-ink">Links</dt>
          <dd className="flex flex-col gap-1">
            {application.links.map((link) => (
              <a
                key={link}
                href={link}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center gap-1 break-all text-brand hover:underline"
              >
                {link}
                <ExternalLink aria-hidden className="size-3.5 shrink-0" />
              </a>
            ))}
          </dd>
        </div>
      ) : null}
      <div className="flex flex-col gap-1">
        <dt className="text-label-sm font-semibold text-ink">Documents</dt>
        <dd className="text-ink-muted">
          {application.files.map((file) => `${file.kind === 'cv' ? 'CV' : 'ID'}: ${file.fileName}`).join(' · ')}
        </dd>
      </div>
    </dl>
  )
}

function WithdrawButton() {
  const withdraw = useWithdrawExpertApplication()
  const [open, setOpen] = useState(false)

  const confirm = async () => {
    try {
      await withdraw.mutateAsync()
      setOpen(false)
      toast.success('Application withdrawn. Your documents have been deleted.')
    } catch (error) {
      toast.error(errorMessage(error, 'We could not withdraw your application. Please try again.'))
    }
  }

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        Withdraw application
      </Button>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!withdraw.isPending) setOpen(next)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Withdraw your application?</DialogTitle>
            <DialogDescription>
              Your CV and ID will be deleted straight away. You can start a new application at any
              time.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" disabled={withdraw.isPending} onClick={() => setOpen(false)}>
              Keep it
            </Button>
            <Button
              variant="destructive"
              isLoading={withdraw.isPending}
              disabled={withdraw.isPending}
              onClick={() => void confirm()}
            >
              Withdraw
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
