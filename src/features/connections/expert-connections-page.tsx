import { useState } from 'react'
import { Inbox, Users } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useExpertConnections, useRemoveExpertConnection, useRespondToConnection } from '@/api/queries'
import { CONNECTION_LIMITS, type ExpertConnection } from '@/api/types'
import {
  Avatar,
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
  Pagination,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
  toast,
} from '@/components/ui'
import { LearnerShell } from '@/features/dashboard/learner-shell'
import { formatDate } from '@/lib/format'
import { errorMessage } from '@/lib/http'

type Tab = 'pending' | 'accepted'
type Confirming = { connection: ExpertConnection; action: 'decline' | 'remove' }

function pageFrom(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

/**
 * The expert's side of connections: requests waiting for an answer, and the
 * learners they are connected with. Tab and page live in the URL.
 */
export function ExpertConnectionsPage() {
  const [params, setParams] = useSearchParams()
  const tab: Tab = params.get('tab') === 'connected' ? 'accepted' : 'pending'
  const page = pageFrom(params.get('page'))
  const list = useExpertConnections({ status: tab, page })
  const respond = useRespondToConnection()
  const [confirming, setConfirming] = useState<Confirming | null>(null)
  const data = list.data
  const pageCount = data ? Math.ceil(data.total / data.pageSize) : 0

  const goTo = (next: { tab?: Tab; page?: number }) => {
    const query = new URLSearchParams()
    if ((next.tab ?? tab) === 'accepted') query.set('tab', 'connected')
    if (next.page && next.page > 1) query.set('page', String(next.page))
    setParams(query, { replace: true })
  }

  const accept = async (connection: ExpertConnection) => {
    try {
      await respond.mutateAsync({ id: connection.id, decision: 'accept' })
      toast.success(`You are now connected with ${connection.learner.name}. We have emailed them.`)
    } catch (error) {
      toast.error(errorMessage(error, 'We could not accept the request. Please try again.'))
    }
  }

  return (
    <LearnerShell>
      <div className="flex flex-col gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-heading-page font-bold text-ink">Connections</h1>
            <p className="pt-1 text-body-lg text-ink-muted">
              Learners who asked to connect with you. Accepting adds them to your connections; no contact details are
              shared either way.
            </p>
          </div>
          <Button asChild variant="secondary">
            <Link to="/experts">View the expert directory</Link>
          </Button>
        </header>

        <Tabs value={tab} onValueChange={(value) => goTo({ tab: value as Tab, page: 1 })}>
          <TabsList>
            <TabsTrigger value="pending">Requests</TabsTrigger>
            <TabsTrigger value="accepted">Connected</TabsTrigger>
          </TabsList>
        </Tabs>

        <section aria-live="polite">
          {list.isLoading ? (
            <div className="flex flex-col gap-4">
              {Array.from({ length: 3 }, (_, index) => (
                <Skeleton key={index} className="h-32 w-full rounded-md" />
              ))}
            </div>
          ) : list.isError || !data ? (
            <ErrorState title="We could not load your connections" error={list.error} onRetry={() => void list.refetch()} />
          ) : data.total === 0 ? (
            tab === 'pending' ? (
              <EmptyState
                title="No requests waiting"
                description="When a learner asks to connect, the request appears here and we email you."
                icon={<Inbox aria-hidden strokeWidth={1.5} />}
              />
            ) : (
              <EmptyState
                title="No connections yet"
                description="Learners you accept appear here."
                icon={<Users aria-hidden strokeWidth={1.5} />}
                action={
                  <Button variant="secondary" size="sm" onClick={() => goTo({ tab: 'pending', page: 1 })}>
                    See requests
                  </Button>
                }
              />
            )
          ) : data.items.length === 0 ? (
            <EmptyState
              title="This page is empty"
              description={`There are only ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}.`}
              action={
                <Button variant="secondary" size="sm" onClick={() => goTo({ page: 1 })}>
                  Go to the first page
                </Button>
              }
            />
          ) : (
            <>
              <ul className="flex flex-col gap-3">
                {data.items.map((connection) => (
                  <li key={connection.id}>
                    <LearnerCard
                      connection={connection}
                      busy={respond.isPending && respond.variables?.id === connection.id}
                      onAccept={() => void accept(connection)}
                      onConfirm={(action) => setConfirming({ connection, action })}
                    />
                  </li>
                ))}
              </ul>
              <Pagination
                className="justify-center pt-6"
                page={page}
                pageCount={pageCount}
                onPageChange={(next) => goTo({ page: next })}
              />
            </>
          )}
        </section>
      </div>

      {confirming ? (
        <ConfirmDialog key={confirming.connection.id} {...confirming} onClose={() => setConfirming(null)} />
      ) : null}
    </LearnerShell>
  )
}

function LearnerCard({
  connection,
  busy,
  onAccept,
  onConfirm,
}: {
  connection: ExpertConnection
  busy: boolean
  onAccept: () => void
  onConfirm: (action: 'decline' | 'remove') => void
}) {
  const { learner } = connection
  const pending = connection.status === 'pending'
  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar size="md" name={learner.name} src={learner.avatarUrl} />
        <div className="min-w-0">
          <h2 className="text-ui-md font-semibold wrap-break-word text-ink">{learner.name}</h2>
          <p className="text-label-sm wrap-break-word text-ink-muted">
            {learner.headline ? `${learner.headline} · ` : ''}
            {pending || !connection.respondedAt
              ? `Asked ${formatDate(connection.requestedAt)}`
              : `Connected ${formatDate(connection.respondedAt)}`}
          </p>
        </div>
      </div>

      {connection.note ? (
        <p className="rounded-sm bg-surface-subtle p-3 text-ui-md whitespace-pre-line wrap-break-word text-ink">
          {connection.note}
        </p>
      ) : pending ? (
        <p className="text-label-sm text-ink-muted">No note with this request.</p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        {learner.portfolioId ? (
          <Button asChild variant="link" size="sm">
            <Link to={`/portfolio/${learner.portfolioId}`}>View portfolio</Link>
          </Button>
        ) : (
          <p className="text-label-sm text-ink-muted">Portfolio not public</p>
        )}
        <div className="flex gap-2">
          {pending ? (
            <>
              <Button variant="secondary" size="sm" disabled={busy} onClick={() => onConfirm('decline')}>
                Decline
              </Button>
              <Button size="sm" isLoading={busy} disabled={busy} onClick={onAccept}>
                Accept
              </Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" onClick={() => onConfirm('remove')}>
              Remove connection
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}

function ConfirmDialog({ connection, action, onClose }: Confirming & { onClose: () => void }) {
  const respond = useRespondToConnection()
  const remove = useRemoveExpertConnection()
  const pending = action === 'decline' ? respond.isPending : remove.isPending
  const name = connection.learner.name

  const confirm = async () => {
    try {
      if (action === 'decline') await respond.mutateAsync({ id: connection.id, decision: 'decline' })
      else await remove.mutateAsync(connection.id)
      toast.success(action === 'decline' ? 'Request declined.' : 'Connection removed.')
      onClose()
    } catch (error) {
      toast.error(errorMessage(error, 'That did not work. Please try again.'))
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{action === 'decline' ? `Decline ${name}'s request?` : `Remove ${name}?`}</DialogTitle>
          <DialogDescription>
            {action === 'decline'
              ? `${name} sees that you declined, without an email, and can ask again after ${CONNECTION_LIMITS.reRequestAfterDays} days.`
              : `You leave each other's connections. ${name} is not emailed, and can ask to connect again later.`}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" disabled={pending} onClick={onClose}>
            Go back
          </Button>
          <Button variant="destructive" isLoading={pending} disabled={pending} onClick={() => void confirm()}>
            {action === 'decline' ? 'Decline' : 'Remove'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
