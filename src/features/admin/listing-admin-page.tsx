import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ExternalLink, FileText, Users } from 'lucide-react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'
import {
  useAdminListing,
  useCloseListing,
  useCreateListing,
  useDeleteListing,
  useListingApplications,
  useListingExperts,
  useMarketplaceCvLink,
  usePublishListing,
  useSetMarketplaceApplicationStatus,
  useUpdateListing,
} from '@/api/queries'
import {
  MARKETPLACE_LIMITS as L,
  type AdminListing,
  type AdminMarketplaceApplication,
  type ListingInput,
  type ListingKind,
  type MarketplaceApplicationStatus,
  type WorkMode,
} from '@/api/types'
import {
  APPLICATION_STATUS_LABEL,
  ApplicationStatusBadge,
  LISTING_KIND_LABEL,
  ListingKindBadge,
  ListingStatusBadge,
  WORK_MODE_LABEL,
} from '@/components/marketplace'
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
  EmptyState,
  ErrorState,
  Field,
  Input,
  Label,
  Pagination,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
  Textarea,
  toast,
} from '@/components/ui'
import { formatBytes, formatDate } from '@/lib/format'
import { errorMessage, isApiError } from '@/lib/http'
import { LearnerShell } from '@/features/dashboard/learner-shell'

const BACK = '/admin/marketplace'

/** `/admin/marketplace/new` creates a draft; `/admin/marketplace/:listingId` edits and reviews one. */
export function ListingAdminPage() {
  const { listingId } = useParams()

  return (
    <LearnerShell>
      <div className="flex flex-col gap-6">
        <div>
          <Button asChild variant="link" size="sm">
            <Link to={BACK}>
              <ArrowLeft aria-hidden className="size-4" />
              All listings
            </Link>
          </Button>
        </div>
        {listingId ? <ExistingListing id={listingId} /> : <NewListing />}
      </div>
    </LearnerShell>
  )
}

function NewListing() {
  const create = useCreateListing()
  const navigate = useNavigate()
  return (
    <>
      <header>
        <h1 className="text-heading-page font-bold text-ink">New listing</h1>
        <p className="pt-1 text-body-lg text-ink-muted">
          Saved as a draft. Nobody outside the UOP team sees it until you publish it.
        </p>
      </header>
      <ListingForm
        submitLabel="Save draft"
        isSaving={create.isPending}
        onSave={async (input) => {
          const listing = await create.mutateAsync(input)
          toast.success('Draft saved.')
          navigate(`/admin/marketplace/${listing!.id}`, { replace: true })
        }}
      />
    </>
  )
}

function ExistingListing({ id }: { id: string }) {
  const listing = useAdminListing(id)

  if (listing.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }
  if (listing.isError || !listing.data) {
    return (
      <ErrorState
        title={
          isApiError(listing.error) && listing.error.status === 404
            ? 'Listing not found'
            : 'We could not load this listing'
        }
        error={listing.error}
        onRetry={() => void listing.refetch()}
      />
    )
  }
  return <ListingManager key={listing.data.id} listing={listing.data} />
}

type View = 'applicants' | 'details'

function ListingManager({ listing }: { listing: AdminListing }) {
  const [view, setView] = useState<View>(listing.status === 'draft' ? 'details' : 'applicants')
  const [dirty, setDirty] = useState(false)
  const update = useUpdateListing(listing.id)
  const counts = listing.applicationCounts
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0)

  return (
    <>
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <ListingKindBadge kind={listing.kind} />
          <ListingStatusBadge status={listing.status} />
        </div>
        <h1 className="text-heading-page font-bold wrap-break-word text-ink">{listing.title}</h1>
        <p className="text-ui-md text-ink-muted">
          {listing.organisation} · Created {formatDate(listing.createdAt)}
          {listing.status !== 'draft' ? ` · Published ${formatDate(listing.publishedAt)}` : ''}
          {listing.closedAt ? ` · Closed ${formatDate(listing.closedAt)}` : ''}
        </p>
        <ListingActions listing={listing} dirty={dirty} />
      </header>

      <Tabs value={view} onValueChange={(value) => setView(value as View)}>
        <TabsList>
          <TabsTrigger value="applicants">Applicants ({total})</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
        </TabsList>
      </Tabs>

      {view === 'applicants' ? (
        <Applicants listing={listing} />
      ) : (
        <>
          {listing.status === 'closed' ? (
            <Alert variant="info" title="This listing is closed">
              Closed listings cannot be edited. Applications already received stay here for review.
            </Alert>
          ) : listing.status === 'published' ? (
            <Alert variant="info" title="This listing is public">
              Changes you save show straight away on the marketplace.
            </Alert>
          ) : null}
          <ListingForm
            listing={listing}
            readOnly={listing.status === 'closed'}
            submitLabel="Save changes"
            isSaving={update.isPending}
            onDirtyChange={setDirty}
            onSave={async (input) => {
              await update.mutateAsync(input)
              toast.success('Listing saved.')
            }}
          />
        </>
      )}
    </>
  )
}

/* Lifecycle actions -------------------------------------------------------- */

type Action = 'publish' | 'close' | 'delete'

const ACTIONS: Record<Action, { title: string; description: string; confirm: string; done: string }> = {
  publish: {
    title: 'Publish this listing?',
    description: 'It appears on the public marketplace straight away and signed-in learners can apply.',
    confirm: 'Publish',
    done: 'Listing published.',
  },
  close: {
    title: 'Close this listing?',
    description:
      'It stops taking applications now and cannot be reopened. Applications already received stay here for review. CVs are deleted 90 days after closing.',
    confirm: 'Close listing',
    done: 'Listing closed.',
  },
  delete: {
    title: 'Delete this draft?',
    description: 'The draft is removed for good. This cannot be undone.',
    confirm: 'Delete draft',
    done: 'Draft deleted.',
  },
}

function ListingActions({ listing, dirty }: { listing: AdminListing; dirty: boolean }) {
  const [action, setAction] = useState<Action | null>(null)
  const publish = usePublishListing(listing.id)
  const close = useCloseListing(listing.id)
  const remove = useDeleteListing(listing.id)
  const navigate = useNavigate()
  const pending = publish.isPending || close.isPending || remove.isPending

  const run = async () => {
    if (!action) return
    try {
      if (action === 'publish') await publish.mutateAsync()
      if (action === 'close') await close.mutateAsync()
      if (action === 'delete') await remove.mutateAsync()
      toast.success(ACTIONS[action].done)
      setAction(null)
      if (action === 'delete') navigate(BACK, { replace: true })
    } catch (error) {
      toast.error(errorMessage(error, 'That did not work. Please try again.'))
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {listing.status === 'draft' ? (
        <Button disabled={dirty} onClick={() => setAction('publish')}>
          Publish
        </Button>
      ) : null}
      {listing.status === 'published' ? (
        <Button variant="secondary" onClick={() => setAction('close')}>
          Close listing
        </Button>
      ) : null}
      {listing.canDelete ? (
        <Button variant="secondary" onClick={() => setAction('delete')}>
          Delete draft
        </Button>
      ) : null}
      {listing.status !== 'draft' ? (
        <Button asChild variant="link" size="sm">
          <Link to={`/marketplace/${listing.id}`} target="_blank" rel="noopener">
            View public page
            <ExternalLink aria-hidden className="size-3.5" />
          </Link>
        </Button>
      ) : null}
      {dirty && listing.status === 'draft' ? (
        <span className="text-label-sm text-ink-muted">Save your changes before publishing.</span>
      ) : null}

      <Dialog
        open={action !== null}
        onOpenChange={(open) => {
          if (!open && !pending) setAction(null)
        }}
      >
        <DialogContent>
          {action ? (
            <>
              <DialogHeader>
                <DialogTitle>{ACTIONS[action].title}</DialogTitle>
                <DialogDescription>{ACTIONS[action].description}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="secondary" disabled={pending} onClick={() => setAction(null)}>
                  Cancel
                </Button>
                <Button
                  variant={action === 'publish' ? 'primary' : 'destructive'}
                  isLoading={pending}
                  disabled={pending}
                  onClick={() => void run()}
                >
                  {ACTIONS[action].confirm}
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}

/* Listing form ------------------------------------------------------------- */

const KINDS = Object.keys(LISTING_KIND_LABEL) as ListingKind[]
const MODES = Object.keys(WORK_MODE_LABEL) as WorkMode[]
const NO_EXPERT = 'none'

const text = (max: number, required?: string) => {
  const base = z.string().trim().max(max, `Keep this to ${max.toLocaleString('en-NG')} characters or fewer.`)
  return required ? base.min(1, required) : base
}

const schema = z.object({
  kind: z.enum(KINDS as [ListingKind, ...ListingKind[]]),
  title: text(L.titleMaxLength, 'Give the listing a title.').refine(
    (value) => value.length >= L.titleMinLength,
    `Use at least ${L.titleMinLength} characters.`,
  ),
  organisation: text(L.organisationMaxLength, 'Name the organisation.'),
  summary: text(L.summaryMaxLength, 'Write a short summary.'),
  description: text(L.descriptionMaxLength, 'Describe the opportunity.'),
  location: text(L.locationMaxLength),
  workMode: z.enum(MODES as [WorkMode, ...WorkMode[]]),
  pay: text(L.payMaxLength),
  closesOn: z.string(),
  expertId: z.string(),
})

type FormValues = z.infer<typeof schema>

const toForm = (listing?: AdminListing): FormValues => ({
  kind: listing?.kind ?? 'job',
  title: listing?.title ?? '',
  organisation: listing?.organisation ?? '',
  summary: listing?.summary ?? '',
  description: listing?.description ?? '',
  location: listing?.location ?? '',
  workMode: listing?.workMode ?? 'remote',
  pay: listing?.pay ?? '',
  closesOn: listing?.closesOn ?? '',
  expertId: listing?.expert?.id ?? '',
})

const toInput = (values: FormValues): ListingInput => ({
  kind: values.kind,
  title: values.title,
  organisation: values.organisation,
  summary: values.summary,
  description: values.description,
  location: values.location || null,
  workMode: values.workMode,
  pay: values.pay || null,
  closesOn: values.closesOn || null,
  expertId: values.kind === 'expert_service' && values.expertId ? values.expertId : null,
})

/** Today in Lagos, for the date picker's minimum. */
const lagosToday = () => new Date(Date.now() + 3_600_000).toISOString().slice(0, 10)

function ListingForm({
  listing,
  readOnly,
  submitLabel,
  isSaving,
  onSave,
  onDirtyChange,
}: {
  listing?: AdminListing
  readOnly?: boolean
  submitLabel: string
  isSaving: boolean
  onSave: (input: ListingInput) => Promise<void>
  onDirtyChange?: (dirty: boolean) => void
}) {
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: toForm(listing) })
  const kind = useWatch({ control, name: 'kind' })
  const experts = useListingExperts(kind === 'expert_service' && !readOnly)

  const save = async (values: FormValues) => {
    try {
      await onSave(toInput(values))
      reset(values)
      onDirtyChange?.(false)
    } catch (error) {
      const fields = isApiError(error) ? error.fieldErrors : undefined
      const known = Object.entries(fields ?? {}).filter(([field]) => field in values)
      for (const [field, message] of known) setError(field as keyof FormValues, { message })
      if (!known.length) toast.error(errorMessage(error, 'We could not save the listing. Please try again.'))
    }
  }

  return (
    <Card className="p-5 md:p-7">
      <form
        noValidate
        onSubmit={handleSubmit((values) => void save(values))}
        onChange={() => onDirtyChange?.(true)}
        className="flex flex-col gap-5"
      >
        <fieldset disabled={readOnly || isSaving} className="flex flex-col gap-5">
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Type" required error={errors.kind?.message}>
              {(props) => (
                <Controller
                  control={control}
                  name="kind"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value)
                        onDirtyChange?.(true)
                      }}
                      disabled={readOnly}
                    >
                      <SelectTrigger {...props} onBlur={field.onBlur}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {KINDS.map((value) => (
                          <SelectItem key={value} value={value}>
                            {LISTING_KIND_LABEL[value]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              )}
            </Field>
            <Field label="Work mode" required error={errors.workMode?.message}>
              {(props) => (
                <Controller
                  control={control}
                  name="workMode"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value)
                        onDirtyChange?.(true)
                      }}
                      disabled={readOnly}
                    >
                      <SelectTrigger {...props} onBlur={field.onBlur}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {MODES.map((value) => (
                          <SelectItem key={value} value={value}>
                            {WORK_MODE_LABEL[value]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              )}
            </Field>
          </div>

          <Field label="Title" required error={errors.title?.message}>
            {(props) => <Input maxLength={L.titleMaxLength} {...register('title')} {...props} />}
          </Field>
          <Field label="Organisation" required error={errors.organisation?.message}>
            {(props) => <Input maxLength={L.organisationMaxLength} {...register('organisation')} {...props} />}
          </Field>
          <Field
            label="Summary"
            required
            error={errors.summary?.message}
            hint="One or two sentences, shown on the marketplace list."
          >
            {(props) => <Textarea rows={2} maxLength={L.summaryMaxLength} {...register('summary')} {...props} />}
          </Field>
          <Field
            label="Description"
            required
            error={errors.description?.message}
            hint="Leave a blank line between paragraphs. Start a line with ## for a heading, - or 1. for a list. Links: [text](https://...)."
          >
            {(props) => (
              <Textarea rows={12} maxLength={L.descriptionMaxLength} {...register('description')} {...props} />
            )}
          </Field>

          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Location" error={errors.location?.message} hint="Optional, e.g. Lagos.">
              {(props) => <Input maxLength={L.locationMaxLength} {...register('location')} {...props} />}
            </Field>
            <Field
              label="Pay or value"
              error={errors.pay?.message}
              hint="Optional. Shown as written. UOP does not handle any payment."
            >
              {(props) => (
                <Input
                  maxLength={L.payMaxLength}
                  placeholder="e.g. NGN 250,000 a month"
                  {...register('pay')}
                  {...props}
                />
              )}
            </Field>
            <Field
              label="Closing date"
              error={errors.closesOn?.message}
              hint="Optional. Applications are accepted until the end of this day (Lagos time)."
            >
              {(props) => <Input type="date" min={lagosToday()} {...register('closesOn')} {...props} />}
            </Field>
            {kind === 'expert_service' ? (
              <Field
                label="Expert"
                error={errors.expertId?.message ?? (experts.isError ? 'We could not load experts.' : undefined)}
                hint="Optional. The approved expert offering this service."
              >
                {(props) => (
                  <Controller
                    control={control}
                    name="expertId"
                    render={({ field }) => (
                      <Select
                        value={field.value || NO_EXPERT}
                        onValueChange={(value) => {
                          field.onChange(value === NO_EXPERT ? '' : value)
                          onDirtyChange?.(true)
                        }}
                        disabled={readOnly || experts.isLoading}
                      >
                        <SelectTrigger {...props} onBlur={field.onBlur}>
                          <SelectValue placeholder={experts.isLoading ? 'Loading experts' : undefined} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={NO_EXPERT}>No expert named</SelectItem>
                          {(experts.data ?? []).map((expert) => (
                            <SelectItem key={expert.id} value={expert.id}>
                              {expert.name}
                            </SelectItem>
                          ))}
                          {listing?.expert && !experts.data?.some((expert) => expert.id === listing.expert?.id) ? (
                            <SelectItem value={listing.expert.id}>{listing.expert.name}</SelectItem>
                          ) : null}
                        </SelectContent>
                      </Select>
                    )}
                  />
                )}
              </Field>
            ) : null}
          </div>
        </fieldset>

        {readOnly ? null : (
          <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5">
            {listing && isDirty ? (
              <Button
                type="button"
                variant="secondary"
                disabled={isSaving}
                onClick={() => {
                  reset(toForm(listing))
                  onDirtyChange?.(false)
                }}
              >
                Discard changes
              </Button>
            ) : null}
            <Button type="submit" isLoading={isSaving} disabled={isSaving}>
              {submitLabel}
            </Button>
          </div>
        )}
      </form>
    </Card>
  )
}

/* Applicants ---------------------------------------------------------------- */

type ApplicantTab = MarketplaceApplicationStatus | 'all'

const APPLICANT_TABS: { value: ApplicantTab; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'submitted', label: 'New' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'not_selected', label: 'Not selected' },
  { value: 'withdrawn', label: 'Withdrawn' },
]

function Applicants({ listing }: { listing: AdminListing }) {
  const [tab, setTab] = useState<ApplicantTab>('all')
  const [page, setPage] = useState(1)
  const applications = useListingApplications(listing.id, { ...(tab === 'all' ? {} : { status: tab }), page })
  const [changing, setChanging] = useState<AdminMarketplaceApplication | null>(null)

  return (
    <section aria-label="Applicants" className="flex flex-col gap-4">
      <Tabs
        value={tab}
        onValueChange={(value) => {
          setTab(value as ApplicantTab)
          setPage(1)
        }}
      >
        <TabsList className="overflow-x-auto">
          {APPLICANT_TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value} className="whitespace-nowrap">
              {item.label}
              {item.value !== 'all' && listing.applicationCounts[item.value]
                ? ` (${listing.applicationCounts[item.value]})`
                : ''}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {applications.isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-40 w-full rounded-md" />
          ))}
        </div>
      ) : applications.isError || !applications.data ? (
        <ErrorState
          title="We could not load applicants"
          error={applications.error}
          onRetry={() => void applications.refetch()}
        />
      ) : !applications.data.items.length ? (
        <EmptyState
          title="No applicants here"
          description={
            listing.status === 'draft'
              ? 'Publish the listing so learners can apply.'
              : tab === 'all'
                ? 'Nobody has applied yet.'
                : `No applications are ${APPLICATION_STATUS_LABEL[tab as MarketplaceApplicationStatus].toLowerCase()}.`
          }
          icon={<Users aria-hidden strokeWidth={1.5} />}
        />
      ) : (
        <>
          <ul className="flex flex-col gap-4">
            {applications.data.items.map((application) => (
              <li key={application.id}>
                <ApplicantCard
                  listingId={listing.id}
                  application={application}
                  onChangeStatus={() => setChanging(application)}
                />
              </li>
            ))}
          </ul>
          <Pagination
            page={page}
            pageCount={Math.ceil(applications.data.total / applications.data.pageSize)}
            onPageChange={setPage}
            className="self-center"
          />
        </>
      )}

      {changing ? (
        <StatusDialog
          key={changing.id}
          listingId={listing.id}
          application={changing}
          onClose={() => setChanging(null)}
        />
      ) : null}
    </section>
  )
}

function ApplicantCard({
  listingId,
  application,
  onChangeStatus,
}: {
  listingId: string
  application: AdminMarketplaceApplication
  onChangeStatus: () => void
}) {
  const { applicant, cv } = application
  const link = useMarketplaceCvLink(listingId)

  const openCv = async () => {
    try {
      const { url } = await link.mutateAsync(application.id)
      // The link downloads the file; it is short-lived and never stored.
      window.location.assign(url)
    } catch (error) {
      toast.error(errorMessage(error, 'We could not open this CV. Please try again.'))
    }
  }

  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-heading-md font-semibold wrap-break-word text-ink">
            {applicant.firstName} {applicant.lastName}
          </h3>
          <p className="text-ui-md break-all text-ink-muted">
            <a href={`mailto:${applicant.email}`} className="hover:text-brand hover:underline">
              {applicant.email}
            </a>
          </p>
          {applicant.headline || applicant.location ? (
            <p className="text-label-sm text-ink-muted">
              {[applicant.headline, applicant.location].filter(Boolean).join(' · ')}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col items-end gap-1">
          <ApplicationStatusBadge status={application.status} />
          <span className="text-label-xs text-ink-muted">Applied {formatDate(application.appliedAt)}</span>
        </div>
      </div>

      {applicant.skills.length ? (
        <div className="flex flex-wrap gap-1.5">
          {applicant.skills.map((skill) => (
            <Badge key={skill} variant="neutral" size="sm" className="text-ink">
              {skill}
            </Badge>
          ))}
        </div>
      ) : null}

      <div className="flex flex-col gap-1">
        <p className="text-label-sm font-semibold text-ink">Note</p>
        <p className="text-ui-md whitespace-pre-line wrap-break-word text-ink">{application.note}</p>
      </div>
      {applicant.bio ? (
        <details>
          <summary className="cursor-pointer text-label-sm font-semibold text-brand">Profile bio</summary>
          <p className="pt-2 text-ui-md whitespace-pre-line wrap-break-word text-ink-muted">{applicant.bio}</p>
        </details>
      ) : null}

      {application.statusNote ? (
        <div className="flex flex-col gap-1 rounded-sm bg-surface-subtle p-3">
          <p className="text-label-sm font-semibold text-ink">
            Sent to the applicant
            {application.statusChangedBy ? ` by ${application.statusChangedBy.name}` : ''}
            {application.statusChangedAt ? `, ${formatDate(application.statusChangedAt)}` : ''}
          </p>
          <p className="text-ui-md whitespace-pre-line wrap-break-word text-ink-muted">{application.statusNote}</p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {cv ? (
            <span className="flex items-center gap-2 text-label-sm text-ink-muted">
              <FileText aria-hidden className="size-4 shrink-0" />
              <span className="break-all">
                {cv.fileName} · {formatBytes(cv.sizeBytes)} ·{' '}
                {cv.available
                  ? `Opened ${cv.viewCount} ${cv.viewCount === 1 ? 'time' : 'times'}`
                  : `Deleted${cv.deletedAt ? ` ${formatDate(cv.deletedAt)}` : ''}`}
              </span>
              {cv.available ? (
                <Button
                  variant="secondary"
                  size="sm"
                  isLoading={link.isPending}
                  disabled={link.isPending}
                  onClick={() => void openCv()}
                >
                  Open CV
                </Button>
              ) : null}
            </span>
          ) : (
            <span className="text-label-sm text-ink-muted">No CV attached</span>
          )}
          {application.portfolioPublic ? (
            <a
              href={`/portfolio/${applicant.id}`}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-1 text-label-sm font-semibold text-brand hover:underline"
            >
              Public portfolio
              <ExternalLink aria-hidden className="size-3.5" />
            </a>
          ) : (
            <span className="text-label-sm text-ink-muted">Portfolio not public</span>
          )}
        </div>
        {application.nextStatuses.length ? (
          <Button size="sm" onClick={onChangeStatus}>
            Change status
          </Button>
        ) : null}
      </div>
    </Card>
  )
}

const STATUS_HELP: Partial<Record<MarketplaceApplicationStatus, string>> = {
  shortlisted: 'The applicant is told they are shortlisted and that you will be in touch.',
  accepted: 'Final. The applicant is told their application was accepted.',
  not_selected: 'Final. The applicant is told they were not selected this time.',
}

function StatusDialog({
  listingId,
  application,
  onClose,
}: {
  listingId: string
  application: AdminMarketplaceApplication
  onClose: () => void
}) {
  const setStatus = useSetMarketplaceApplicationStatus(listingId)
  const [status, setStatusChoice] = useState<MarketplaceApplicationStatus>(application.nextStatuses[0])
  const [note, setNote] = useState('')
  const name = `${application.applicant.firstName} ${application.applicant.lastName}`.trim()

  const confirm = async () => {
    try {
      await setStatus.mutateAsync({ id: application.id, status, ...(note.trim() ? { note: note.trim() } : {}) })
      toast.success(`Marked as ${APPLICATION_STATUS_LABEL[status].toLowerCase()}. ${name} has been emailed.`)
      onClose()
    } catch (error) {
      toast.error(errorMessage(error, 'We could not change the status. Please try again.'))
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !setStatus.isPending) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change status for {name}</DialogTitle>
          <DialogDescription>The applicant is emailed straight away, with your note if you add one.</DialogDescription>
        </DialogHeader>
        <RadioGroup
          value={status}
          onValueChange={(value) => setStatusChoice(value as MarketplaceApplicationStatus)}
          aria-label="New status"
          className="flex flex-col gap-3"
        >
          {application.nextStatuses.map((option) => (
            <div key={option} className="flex items-start gap-3">
              <RadioGroupItem value={option} id={`status-${option}`} className="mt-0.5" />
              <Label htmlFor={`status-${option}`} className="flex flex-col gap-0.5 font-normal">
                <span className="text-ui-md font-semibold text-ink">{APPLICATION_STATUS_LABEL[option]}</span>
                <span className="text-label-sm text-ink-muted">{STATUS_HELP[option]}</span>
              </Label>
            </div>
          ))}
        </RadioGroup>
        <Field label="Note to the applicant" hint="Optional. Included in the email and shown in their applications.">
          {(props) => (
            <Textarea
              rows={4}
              maxLength={L.noteMaxLength}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              {...props}
            />
          )}
        </Field>
        <DialogFooter>
          <Button variant="secondary" disabled={setStatus.isPending} onClick={onClose}>
            Cancel
          </Button>
          <Button isLoading={setStatus.isPending} disabled={setStatus.isPending} onClick={() => void confirm()}>
            Save and email
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
