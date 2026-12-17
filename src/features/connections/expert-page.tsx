import { useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { BookOpen, CheckCircle2, Clock } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Link, useParams } from 'react-router-dom'
import { z } from 'zod'
import { useCancelConnection, useExpert, useRequestConnection } from '@/api/queries'
import { CONNECTION_LIMITS as L, type ExpertProfile } from '@/api/types'
import { CourseCard } from '@/components/course'
import { SiteHeader } from '@/components/layout'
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
  Skeleton,
  SkeletonText,
  Textarea,
  toast,
} from '@/components/ui'
import { SignInDialog, useSession } from '@/features/auth'
import { formatDate } from '@/lib/format'
import { errorMessage, isApiError } from '@/lib/http'

/** An approved expert's public profile. Signed-in learners ask to connect from here. */
export function ExpertPage() {
  const { expertId = '' } = useParams()
  const { user } = useSession()
  const expert = useExpert(expertId, user?.id)
  const notFound = isApiError(expert.error) && expert.error.status === 404

  return (
    <div className="min-h-dvh bg-surface">
      <SiteHeader />

      <div className="border-b border-border">
        <div className="mx-auto max-w-[1060px] px-6 py-2.5">
          <Breadcrumb items={[{ label: 'Experts', href: '/experts' }, { label: expert.data?.name ?? 'Expert' }]} />
        </div>
      </div>

      <main className="mx-auto max-w-[1060px] px-6 py-8">
        {expert.isLoading ? (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <Skeleton className="size-20 rounded-full" />
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-8 w-64" />
                  <Skeleton className="h-5 w-40" />
                </div>
              </div>
              <SkeletonText lines={4} />
            </div>
            <Skeleton className="h-44 w-full rounded-md" />
          </div>
        ) : notFound ? (
          <EmptyState
            title="Expert not found"
            description="This profile may no longer be available. Browse the experts on UOP."
            action={
              <Button asChild variant="secondary" size="sm">
                <Link to="/experts">Browse experts</Link>
              </Button>
            }
          />
        ) : expert.isError || !expert.data ? (
          <ErrorState title="We could not load this profile" error={expert.error} onRetry={() => void expert.refetch()} />
        ) : (
          <ExpertBody expert={expert.data} />
        )}
      </main>
    </div>
  )
}

function ExpertBody({ expert }: { expert: ExpertProfile }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
      <article className="flex min-w-0 flex-col gap-6">
        <header className="flex items-center gap-4">
          <Avatar size="xl" name={expert.name} src={expert.avatarUrl} />
          <div className="min-w-0">
            <h1 className="text-heading-page font-bold wrap-break-word text-ink">{expert.name}</h1>
            <p className="pt-1 text-body-lg wrap-break-word text-ink-muted">{expert.title}</p>
          </div>
        </header>

        <section aria-labelledby="about-heading" className="flex flex-col gap-2">
          <h2 id="about-heading" className="text-heading-md font-semibold text-ink">
            About
          </h2>
          <p className="text-body-lg whitespace-pre-line wrap-break-word text-ink">{expert.bio}</p>
        </section>

        <section aria-labelledby="courses-heading" className="flex flex-col gap-4">
          <h2 id="courses-heading" className="text-heading-md font-semibold text-ink">
            Courses
          </h2>
          {expert.courses.length ? (
            <ul className="grid gap-5 sm:grid-cols-2">
              {expert.courses.map((course) => (
                <li key={course.id}>
                  <CourseCard course={course} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="No published courses yet"
              description={`${expert.name} has not published a course on UOP yet.`}
              icon={<BookOpen aria-hidden strokeWidth={1.5} />}
              action={
                <Button asChild variant="secondary" size="sm">
                  <Link to="/courses">Explore all courses</Link>
                </Button>
              }
            />
          )}
        </section>
      </article>

      <aside>
        <ConnectCard expert={expert} />
      </aside>
    </div>
  )
}

function ConnectCard({ expert }: { expert: ExpertProfile }) {
  const { isSignedIn, isLoading } = useSession()
  const [authOpen, setAuthOpen] = useState(false)
  const [asking, setAsking] = useState(false)
  // After signing in from here, the request form opens once we know the viewer may still ask.
  const [askAfterSignIn, setAskAfterSignIn] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const viewer = expert.viewer
  const requestOpen = asking || (askAfterSignIn && viewer?.state === 'none')
  const closeRequest = () => {
    setAsking(false)
    setAskAfterSignIn(false)
  }

  let body: React.ReactNode
  if (!isSignedIn || !viewer) {
    body = (
      <>
        <h2 className="text-heading-md font-semibold text-ink">Connect with {expert.name}</h2>
        <p className="text-ui-md text-ink-muted">
          Ask to connect. If they accept, you appear in each other&apos;s connections.
        </p>
        <Button fullWidth disabled={isLoading || isSignedIn} onClick={() => setAuthOpen(true)}>
          {isLoading || isSignedIn ? 'Connect' : 'Sign in to connect'}
        </Button>
      </>
    )
  } else if (viewer.state === 'none') {
    body = (
      <>
        <h2 className="text-heading-md font-semibold text-ink">Connect with {expert.name}</h2>
        <p className="text-ui-md text-ink-muted">
          Send a request, with a short note if you like. If they accept, you appear in each other&apos;s
          connections.
        </p>
        <Button fullWidth onClick={() => setAsking(true)}>
          Connect
        </Button>
      </>
    )
  } else if (viewer.state === 'pending') {
    body = (
      <>
        <div className="flex items-center gap-2">
          <Clock aria-hidden className="size-5 shrink-0 text-brand" />
          <h2 className="text-heading-md font-semibold text-ink">Request sent</h2>
        </div>
        <p className="text-ui-md text-ink-muted">
          {expert.name} has not answered yet. We email you if they accept.
        </p>
        <Button variant="secondary" fullWidth onClick={() => setCancelling(true)}>
          Cancel request
        </Button>
      </>
    )
  } else if (viewer.state === 'connected') {
    body = (
      <>
        <div className="flex items-center gap-2">
          <CheckCircle2 aria-hidden className="size-5 shrink-0 text-success" />
          <h2 className="text-heading-md font-semibold text-ink">You are connected</h2>
        </div>
        <p className="text-ui-md text-ink-muted">{expert.name} is in your connections.</p>
        <Button asChild variant="secondary" fullWidth>
          <Link to="/connections">View my connections</Link>
        </Button>
      </>
    )
  } else if (viewer.state === 'declined') {
    body = (
      <>
        <h2 className="text-heading-md font-semibold text-ink">Not this time</h2>
        <p className="text-ui-md text-ink-muted">
          {expert.name} declined your last request.
          {viewer.canRequestFrom ? ` You can ask again from ${formatDate(viewer.canRequestFrom)}.` : ''}
        </p>
        <Button asChild variant="secondary" fullWidth>
          <Link to="/experts">Browse other experts</Link>
        </Button>
      </>
    )
  } else if (viewer.state === 'self') {
    body = (
      <>
        <h2 className="text-heading-md font-semibold text-ink">Your public profile</h2>
        <p className="text-ui-md text-ink-muted">This is how learners see you. Requests to connect arrive on your connections page.</p>
        <Button asChild variant="secondary" fullWidth>
          <Link to="/teach/connections">Connection requests</Link>
        </Button>
      </>
    )
  } else {
    body = (
      <>
        <h2 className="text-heading-md font-semibold text-ink">Connections are for learners</h2>
        <p className="text-ui-md text-ink-muted">
          Learners connect with experts. As an expert, you receive requests rather than send them.
        </p>
      </>
    )
  }

  return (
    <Card className="flex flex-col gap-4 p-5">
      {body}
      <SignInDialog
        open={authOpen}
        onOpenChange={setAuthOpen}
        returnTo={`/experts/${expert.id}`}
        onAuthenticated={() => setAskAfterSignIn(true)}
      />
      {requestOpen ? <RequestDialog expert={expert} onClose={closeRequest} /> : null}
      {cancelling && viewer?.connectionId ? (
        <CancelDialog connectionId={viewer.connectionId} name={expert.name} onClose={() => setCancelling(false)} />
      ) : null}
    </Card>
  )
}

const requestSchema = z.object({
  note: z.string().trim().max(L.noteMaxLength, `Keep this to ${L.noteMaxLength} characters or fewer.`),
})

type RequestValues = z.infer<typeof requestSchema>

function RequestDialog({ expert, onClose }: { expert: ExpertProfile; onClose: () => void }) {
  const request = useRequestConnection(expert.id)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RequestValues>({ resolver: zodResolver(requestSchema), defaultValues: { note: '' } })

  const send = async ({ note }: RequestValues) => {
    try {
      await request.mutateAsync(note || undefined)
      toast.success(`Request sent. We will email you if ${expert.name} accepts.`)
      onClose()
    } catch (error) {
      const fields = isApiError(error) ? error.fieldErrors : undefined
      if (fields?.note) setError('note', { message: fields.note })
      else toast.error(errorMessage(error, 'We could not send your request. Please try again.'))
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !request.isPending) onClose()
      }}
    >
      <DialogContent>
        <form noValidate onSubmit={handleSubmit((values) => void send(values))} className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle>Connect with {expert.name}</DialogTitle>
            <DialogDescription>
              They see your name, headline and photo, your note, and your portfolio if it is public. No email
              address or other contact details are shared.
            </DialogDescription>
          </DialogHeader>
          <Field
            label="Note"
            error={errors.note?.message}
            hint={`Optional. Up to ${L.noteMaxLength} characters, for ${expert.name} only.`}
          >
            {(props) => (
              <Textarea
                rows={5}
                maxLength={L.noteMaxLength}
                placeholder="Say who you are and what you would like to learn."
                autoFocus
                {...register('note')}
                {...props}
              />
            )}
          </Field>
          <DialogFooter>
            <Button type="button" variant="secondary" disabled={request.isPending} onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" isLoading={request.isPending} disabled={request.isPending}>
              Send request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function CancelDialog({ connectionId, name, onClose }: { connectionId: string; name: string; onClose: () => void }) {
  const cancel = useCancelConnection()

  const confirm = async () => {
    try {
      await cancel.mutateAsync(connectionId)
      toast.success('Request cancelled.')
      onClose()
    } catch (error) {
      toast.error(errorMessage(error, 'We could not cancel the request. Please try again.'))
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !cancel.isPending) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel your request?</DialogTitle>
          <DialogDescription>{name} will no longer see it. You can send a new one later.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" disabled={cancel.isPending} onClick={onClose}>
            Keep request
          </Button>
          <Button variant="destructive" isLoading={cancel.isPending} disabled={cancel.isPending} onClick={() => void confirm()}>
            Cancel request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
