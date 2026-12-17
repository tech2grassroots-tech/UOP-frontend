import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useParams } from 'react-router-dom'
import { z } from 'zod'
import { useApplyToListing, useListing } from '@/api/queries'
import { MARKETPLACE_LIMITS as L, type ListingDetail } from '@/api/types'
import { LessonText } from '@/components/course'
import { SiteHeader } from '@/components/layout'
import { ApplicationStatusBadge, ListingFacts, ListingKindBadge } from '@/components/marketplace'
import {
  Avatar,
  Breadcrumb,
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
  FileInput,
  Skeleton,
  SkeletonText,
  Textarea,
  toast,
} from '@/components/ui'
import { SignInDialog, useSession } from '@/features/auth'
import { formatDate } from '@/lib/format'
import { errorMessage, isApiError } from '@/lib/http'

/** One listing, public. Signed-in learners apply from here. */
export function ListingPage() {
  const { listingId = '' } = useParams()
  const { user } = useSession()
  const listing = useListing(listingId, user?.id)
  const notFound = isApiError(listing.error) && listing.error.status === 404

  return (
    <div className="min-h-dvh bg-surface">
      <SiteHeader />

      <div className="border-b border-border">
        <div className="mx-auto max-w-[1060px] px-6 py-2.5">
          <Breadcrumb
            items={[{ label: 'Marketplace', href: '/marketplace' }, { label: listing.data?.title ?? 'Listing' }]}
          />
        </div>
      </div>

      <main className="mx-auto max-w-[1060px] px-6 py-8">
        {listing.isLoading ? (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="flex flex-col gap-4">
              <Skeleton className="h-10 w-80" />
              <Skeleton className="h-5 w-56" />
              <SkeletonText lines={6} />
            </div>
            <Skeleton className="h-48 w-full rounded-md" />
          </div>
        ) : notFound ? (
          <EmptyState
            title="Listing not found"
            description="It may have been removed. Browse the marketplace for what is open now."
            action={
              <Button asChild variant="secondary" size="sm">
                <Link to="/marketplace">Browse the marketplace</Link>
              </Button>
            }
          />
        ) : listing.isError || !listing.data ? (
          <ErrorState
            title="We could not load this listing"
            error={listing.error}
            onRetry={() => void listing.refetch()}
          />
        ) : (
          <ListingBody listing={listing.data} />
        )}
      </main>
    </div>
  )
}

function ListingBody({ listing }: { listing: ListingDetail }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <article className="flex min-w-0 flex-col gap-5">
        <header className="flex flex-col gap-3">
          <ListingKindBadge kind={listing.kind} />
          <h1 className="text-heading-page font-bold wrap-break-word text-ink">{listing.title}</h1>
          <p className="text-body-lg text-ink-muted">{listing.organisation}</p>
          <ListingFacts listing={listing} />
        </header>
        <p className="text-body-lg wrap-break-word text-ink">{listing.summary}</p>
        <LessonText text={listing.description} />
      </article>

      <aside className="flex flex-col gap-5">
        <ApplyCard listing={listing} />
        {listing.expert ? (
          <Card className="flex flex-col gap-3 p-5">
            <h2 className="text-heading-md font-semibold text-ink">Offered by</h2>
            <div className="flex items-center gap-3">
              <Avatar size="md" name={listing.expert.name} src={listing.expert.avatarUrl} />
              <div className="min-w-0">
                <p className="text-ui-md font-semibold wrap-break-word text-ink">{listing.expert.name}</p>
                {listing.expert.title ? (
                  <p className="text-label-sm text-ink-muted">{listing.expert.title}</p>
                ) : null}
              </div>
            </div>
          </Card>
        ) : null}
      </aside>
    </div>
  )
}

function ApplyCard({ listing }: { listing: ListingDetail }) {
  const { isSignedIn, isLoading } = useSession()
  const [authOpen, setAuthOpen] = useState(false)
  const [applying, setApplying] = useState(false)
  const mine = listing.myApplication

  return (
    <Card className="flex flex-col gap-4 p-5">
      {mine ? (
        <>
          <div className="flex items-center gap-2">
            <CheckCircle2 aria-hidden className="size-5 shrink-0 text-success" />
            <h2 className="text-heading-md font-semibold text-ink">You applied</h2>
          </div>
          <p className="text-ui-md text-ink-muted">
            On {formatDate(mine.appliedAt)}. We email you when your application moves on.
          </p>
          <ApplicationStatusBadge status={mine.status} />
          <Button asChild variant="secondary" fullWidth>
            <Link to="/marketplace/applications">View my applications</Link>
          </Button>
        </>
      ) : !listing.open ? (
        <>
          <h2 className="text-heading-md font-semibold text-ink">Applications are closed</h2>
          <p className="text-ui-md text-ink-muted">This listing no longer accepts applications.</p>
          <Button asChild variant="secondary" fullWidth>
            <Link to="/marketplace">See open opportunities</Link>
          </Button>
        </>
      ) : (
        <>
          <h2 className="text-heading-md font-semibold text-ink">Interested?</h2>
          <p className="text-ui-md text-ink-muted">
            Apply with a short note and, if you like, your CV. The UOP team shares your profile with{' '}
            {listing.organisation} if you are shortlisted.
          </p>
          <Button
            fullWidth
            disabled={isLoading}
            onClick={() => (isSignedIn ? setApplying(true) : setAuthOpen(true))}
          >
            {isSignedIn || isLoading ? 'Apply' : 'Sign in to apply'}
          </Button>
        </>
      )}

      <SignInDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        returnTo={`/marketplace/${listing.id}`}
        onAuthenticated={() => setApplying(true)}
      />
      {applying ? <ApplyDialog listing={listing} onClose={() => setApplying(false)} /> : null}
    </Card>
  )
}

const noteSchema = z.object({
  note: z
    .string()
    .trim()
    .min(1, 'Write a short note about why you are applying.')
    .max(L.noteMaxLength, `Keep this to ${L.noteMaxLength} characters or fewer.`),
})

type NoteValues = z.infer<typeof noteSchema>

/** Mirrors the API, which checks the file's content as well. */
function cvProblem(file: File): string | undefined {
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) return 'Upload your CV as a PDF.'
  if (file.size > L.cvMaxBytes) return 'Files must be 10 MB or smaller.'
  if (file.size === 0) return 'The file is empty.'
  return undefined
}

function ApplyDialog({ listing, onClose }: { listing: ListingDetail; onClose: () => void }) {
  const apply = useApplyToListing(listing.id)
  const [cv, setCv] = useState<File | null>(null)
  const [cvError, setCvError] = useState<string>()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<NoteValues>({ resolver: zodResolver(noteSchema), defaultValues: { note: '' } })

  const send = async ({ note }: NoteValues) => {
    if (cvError) return
    try {
      await apply.mutateAsync({ note, ...(cv ? { cv } : {}) })
      toast.success('Application sent. We will email you when it moves on.')
      onClose()
    } catch (error) {
      const fields = isApiError(error) ? error.fieldErrors : undefined
      if (fields?.note) setError('note', { message: fields.note })
      if (fields?.file) setCvError(fields.file)
      if (!fields?.note && !fields?.file) {
        toast.error(errorMessage(error, 'We could not send your application. Please try again.'))
      }
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !apply.isPending) onClose()
      }}
    >
      <DialogContent>
        <form noValidate onSubmit={handleSubmit((values) => void send(values))} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>Apply for "{listing.title}"</DialogTitle>
            <DialogDescription>
              Your UOP profile is sent with your application, as it is now. You can apply once, and
              withdraw until the team makes a final decision.
            </DialogDescription>
          </DialogHeader>
          <Field
            label="Why are you a good fit?"
            required
            error={errors.note?.message}
            hint={`Up to ${L.noteMaxLength.toLocaleString('en-NG')} characters.`}
          >
            {(props) => <Textarea rows={6} maxLength={L.noteMaxLength} autoFocus {...register('note')} {...props} />}
          </Field>
          <Field label="CV" error={cvError} hint="Optional. A PDF of up to 10 MB, seen only by the UOP team.">
            {(props) => (
              <FileInput
                accept="application/pdf,.pdf"
                buttonLabel={cv ? 'Replace PDF' : 'Choose PDF'}
                fileName={cv?.name}
                disabled={apply.isPending}
                onFileSelect={(file) => {
                  if (!file) return
                  const problem = cvProblem(file)
                  setCvError(problem)
                  setCv(problem ? null : file)
                }}
                {...props}
              />
            )}
          </Field>
          {cv ? (
            <Button type="button" variant="link" size="sm" className="self-start" onClick={() => setCv(null)}>
              Remove CV
            </Button>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="secondary" disabled={apply.isPending} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={apply.isPending} disabled={apply.isPending}>
              Send application
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
