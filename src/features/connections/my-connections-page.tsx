import { useState } from 'react'
import { Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCancelConnection, useMyConnections, useRemoveConnection } from '@/api/queries'
import type { MyConnection } from '@/api/types'
import { ConnectionStatusBadge } from '@/components/connections'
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
  Skeleton,
  toast,
} from '@/components/ui'
import { LearnerShell } from '@/features/dashboard/learner-shell'
import { formatDate } from '@/lib/format'
import { errorMessage } from '@/lib/http'

const SECTIONS: { status: MyConnection['status']; title: string }[] = [
  { status: 'accepted', title: 'Connected' },
  { status: 'pending', title: 'Waiting for an answer' },
  { status: 'declined', title: 'Declined' },
]

type Ending = { connection: MyConnection; action: 'cancel' | 'remove' }

/** The learner's connections with experts, and the requests they have sent. */
export function MyConnectionsPage() {
  const connections = useMyConnections()
  const [ending, setEnding] = useState<Ending | null>(null)
  const items = connections.data ?? []

  return (
    <LearnerShell>
      <div className="flex flex-col gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-heading-page font-bold text-ink">Connections</h1>
            <p className="pt-1 text-body-lg text-ink-muted">
              Experts you are connected with, and the requests you have sent. We email you when an expert accepts.
            </p>
          </div>
          <Button asChild variant="secondary">
            <Link to="/experts">Find experts</Link>
          </Button>
        </header>

        {connections.isLoading ? (
          <div className="flex flex-col gap-4">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-28 w-full rounded-md" />
            ))}
          </div>
        ) : connections.isError || !connections.data ? (
          <ErrorState
            title="We could not load your connections"
            error={connections.error}
            onRetry={() => void connections.refetch()}
          />
        ) : !items.length ? (
          <EmptyState
            title="No connections yet"
            description="Find an expert whose work you admire and ask to connect."
            icon={<Users aria-hidden strokeWidth={1.5} />}
            action={
              <Button asChild size="sm">
                <Link to="/experts">Find experts</Link>
              </Button>
            }
          />
        ) : (
          SECTIONS.map(({ status, title }) => {
            const group = items.filter((item) => item.status === status)
            if (!group.length) return null
            return (
              <section key={status} aria-labelledby={`connections-${status}`} className="flex flex-col gap-3">
                <h2 id={`connections-${status}`} className="text-heading-md font-semibold text-ink">
                  {title} <span className="text-ink-muted">({group.length})</span>
                </h2>
                <ul className="flex flex-col gap-3">
                  {group.map((connection) => (
                    <li key={connection.id}>
                      <ConnectionCard
                        connection={connection}
                        onEnd={(action) => setEnding({ connection, action })}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            )
          })
        )}
      </div>

      {ending ? <EndDialog key={ending.connection.id} {...ending} onClose={() => setEnding(null)} /> : null}
    </LearnerShell>
  )
}

function ConnectionCard({
  connection,
  onEnd,
}: {
  connection: MyConnection
  onEnd: (action: 'cancel' | 'remove') => void
}) {
  const { expert } = connection
  const when =
    connection.status === 'accepted' && connection.respondedAt
      ? `Connected ${formatDate(connection.respondedAt)}`
      : connection.status === 'declined'
        ? connection.canRequestFrom
          ? `You can ask again from ${formatDate(connection.canRequestFrom)}`
          : 'You can ask again now'
        : `Requested ${formatDate(connection.requestedAt)}`

  return (
    <Card className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar size="md" name={expert.name} src={expert.avatarUrl} />
          <div className="min-w-0">
            <h3 className="text-ui-md font-semibold wrap-break-word text-ink">
              {expert.profileAvailable ? (
                <Link to={`/experts/${expert.id}`} className="hover:text-brand hover:underline">
                  {expert.name}
                </Link>
              ) : (
                expert.name
              )}
            </h3>
            <p className="text-label-sm wrap-break-word text-ink-muted">
              {expert.profileAvailable ? expert.title : 'No longer an expert on UOP'} · {when}
            </p>
          </div>
        </div>
        <ConnectionStatusBadge status={connection.status} />
      </div>

      {connection.note ? (
        <details>
          <summary className="cursor-pointer text-label-sm font-semibold text-brand">Your note</summary>
          <p className="pt-2 text-ui-md whitespace-pre-line wrap-break-word text-ink-muted">{connection.note}</p>
        </details>
      ) : null}

      {connection.status === 'pending' || connection.status === 'accepted' ? (
        <div className="flex justify-end border-t border-border pt-3">
          <Button variant="secondary" size="sm" onClick={() => onEnd(connection.status === 'pending' ? 'cancel' : 'remove')}>
            {connection.status === 'pending' ? 'Cancel request' : 'Remove connection'}
          </Button>
        </div>
      ) : null}
    </Card>
  )
}

function EndDialog({ connection, action, onClose }: Ending & { onClose: () => void }) {
  const cancel = useCancelConnection()
  const remove = useRemoveConnection()
  const mutation = action === 'cancel' ? cancel : remove
  const name = connection.expert.name

  const confirm = async () => {
    try {
      await mutation.mutateAsync(connection.id)
      toast.success(action === 'cancel' ? 'Request cancelled.' : 'Connection removed.')
      onClose()
    } catch (error) {
      toast.error(errorMessage(error, 'That did not work. Please try again.'))
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{action === 'cancel' ? 'Cancel your request?' : `Remove ${name}?`}</DialogTitle>
          <DialogDescription>
            {action === 'cancel'
              ? `${name} will no longer see it. You can send a new one later.`
              : `You leave each other's connections. ${name} is not told, and you can ask to connect again later.`}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" disabled={mutation.isPending} onClick={onClose}>
            {action === 'cancel' ? 'Keep request' : 'Keep connection'}
          </Button>
          <Button
            variant="destructive"
            isLoading={mutation.isPending}
            disabled={mutation.isPending}
            onClick={() => void confirm()}
          >
            {action === 'cancel' ? 'Cancel request' : 'Remove'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
