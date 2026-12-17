import { useState } from 'react'
import { Briefcase, FileText } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMyMarketplaceApplications, useWithdrawMarketplaceApplication } from '@/api/queries'
import type { MyMarketplaceApplication } from '@/api/types'
import { ApplicationStatusBadge, ListingKindBadge } from '@/components/marketplace'
import {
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
import { formatBytes, formatDate, formatDay } from '@/lib/format'
import { errorMessage } from '@/lib/http'
import { LearnerShell } from '@/features/dashboard/learner-shell'

/** The learner's marketplace applications, newest first. */
export function MyApplicationsPage() {
  const applications = useMyMarketplaceApplications()
  const [withdrawing, setWithdrawing] = useState<MyMarketplaceApplication | null>(null)

  return (
    <LearnerShell>
      <div className="flex flex-col gap-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-heading-page font-bold text-ink">My applications</h1>
            <p className="pt-1 text-body-lg text-ink-muted">
              Jobs, gigs, scholarships and expert services you have applied for. We email you
              whenever one moves on.
            </p>
          </div>
          <Button asChild variant="secondary">
            <Link to="/marketplace">Browse the marketplace</Link>
          </Button>
        </header>

        {applications.isLoading ? (
          <div className="flex flex-col gap-4">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-36 w-full rounded-md" />
            ))}
          </div>
        ) : applications.isError || !applications.data ? (
          <ErrorState
            title="We could not load your applications"
            error={applications.error}
            onRetry={() => void applications.refetch()}
          />
        ) : !applications.data.length ? (
          <EmptyState
            title="No applications yet"
            description="Find an opportunity in the marketplace and apply with a short note."
            icon={<Briefcase aria-hidden strokeWidth={1.5} />}
            action={
              <Button asChild size="sm">
                <Link to="/marketplace">Browse the marketplace</Link>
              </Button>
            }
          />
        ) : (
          <ul className="flex flex-col gap-4">
            {applications.data.map((application) => (
              <li key={application.id}>
                <ApplicationCard application={application} onWithdraw={() => setWithdrawing(application)} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {withdrawing ? (
        <WithdrawDialog key={withdrawing.id} application={withdrawing} onClose={() => setWithdrawing(null)} />
      ) : null}
    </LearnerShell>
  )
}

function ApplicationCard({
  application,
  onWithdraw,
}: {
  application: MyMarketplaceApplication
  onWithdraw: () => void
}) {
  const { listing } = application
  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <ListingKindBadge kind={listing.kind} />
          <h2 className="text-heading-md font-semibold wrap-break-word text-ink">
            <Link to={`/marketplace/${listing.id}`} className="hover:text-brand hover:underline">
              {listing.title}
            </Link>
          </h2>
          <p className="text-ui-md text-ink-muted">
            {listing.organisation} · Applied {formatDate(application.appliedAt)}
            {listing.open ? (listing.closesOn ? ` · Closes ${formatDay(listing.closesOn)}` : '') : ' · Listing closed'}
          </p>
        </div>
        <ApplicationStatusBadge status={application.status} />
      </div>

      {application.statusNote ? (
        <div className="flex flex-col gap-1 rounded-sm bg-surface-subtle p-3">
          <p className="text-label-sm font-semibold text-ink">
            From the UOP team
            {application.statusChangedAt ? `, ${formatDate(application.statusChangedAt)}` : ''}
          </p>
          <p className="text-ui-md whitespace-pre-line wrap-break-word text-ink">{application.statusNote}</p>
        </div>
      ) : null}

      <details className="group">
        <summary className="cursor-pointer text-label-sm font-semibold text-brand">Your note</summary>
        <p className="pt-2 text-ui-md whitespace-pre-line wrap-break-word text-ink-muted">{application.note}</p>
      </details>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="flex items-center gap-1.5 text-label-sm text-ink-muted">
          <FileText aria-hidden className="size-4 shrink-0" />
          {application.cv
            ? `${application.cv.fileName} · ${formatBytes(application.cv.sizeBytes)}`
            : 'No CV attached'}
        </p>
        {application.canWithdraw ? (
          <Button variant="secondary" size="sm" onClick={onWithdraw}>
            Withdraw
          </Button>
        ) : null}
      </div>
    </Card>
  )
}

function WithdrawDialog({ application, onClose }: { application: MyMarketplaceApplication; onClose: () => void }) {
  const withdraw = useWithdrawMarketplaceApplication()

  const confirm = async () => {
    try {
      await withdraw.mutateAsync(application.id)
      toast.success('Application withdrawn.')
      onClose()
    } catch (error) {
      toast.error(errorMessage(error, 'We could not withdraw the application. Please try again.'))
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !withdraw.isPending) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Withdraw your application?</DialogTitle>
          <DialogDescription>
            For "{application.listing.title}". You cannot apply for this listing again
            {application.cv ? ', and your CV is deleted straight away' : ''}.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary" disabled={withdraw.isPending} onClick={onClose}>
            Keep application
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
  )
}
