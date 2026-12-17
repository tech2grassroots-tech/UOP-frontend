import { Banknote, CalendarClock, MapPin, Monitor } from 'lucide-react'
import type {
  ListingKind,
  ListingStatus,
  ListingSummary,
  MarketplaceApplicationStatus,
  WorkMode,
} from '@/api/types'
import { Badge, type BadgeProps } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatDay } from '@/lib/format'

export const LISTING_KIND_LABEL: Record<ListingKind, string> = {
  job: 'Job',
  gig: 'Gig',
  scholarship: 'Scholarship',
  expert_service: 'Expert service',
}

export const WORK_MODE_LABEL: Record<WorkMode, string> = {
  remote: 'Remote',
  on_site: 'On-site',
  hybrid: 'Hybrid',
}

export const APPLICATION_STATUS_LABEL: Record<MarketplaceApplicationStatus, string> = {
  submitted: 'Submitted',
  shortlisted: 'Shortlisted',
  not_selected: 'Not selected',
  accepted: 'Accepted',
  withdrawn: 'Withdrawn',
}

const APPLICATION_VARIANT: Record<MarketplaceApplicationStatus, BadgeProps['variant']> = {
  submitted: 'trend',
  shortlisted: 'brand',
  not_selected: 'neutral',
  accepted: 'success',
  withdrawn: 'neutral',
}

export function ApplicationStatusBadge({ status }: { status: MarketplaceApplicationStatus }) {
  return (
    <Badge variant={APPLICATION_VARIANT[status]} size="sm">
      {APPLICATION_STATUS_LABEL[status]}
    </Badge>
  )
}

export const LISTING_STATUS_LABEL: Record<ListingStatus, string> = {
  draft: 'Draft',
  published: 'Open',
  closed: 'Closed',
}

const LISTING_VARIANT: Record<ListingStatus, BadgeProps['variant']> = {
  draft: 'neutral',
  published: 'success',
  closed: 'danger',
}

export function ListingStatusBadge({ status }: { status: ListingStatus }) {
  return (
    <Badge variant={LISTING_VARIANT[status]} size="sm">
      {LISTING_STATUS_LABEL[status]}
    </Badge>
  )
}

export function ListingKindBadge({ kind }: { kind: ListingKind }) {
  return (
    <Badge variant="trend" size="sm" shape="square">
      {LISTING_KIND_LABEL[kind]}
    </Badge>
  )
}

/** Work mode, location, pay and closing date, as one wrapped line of facts. */
export function ListingFacts({
  listing,
  className,
}: {
  listing: Pick<ListingSummary, 'workMode' | 'location' | 'pay' | 'closesOn' | 'open'>
  className?: string
}) {
  const facts = [
    { icon: Monitor, text: WORK_MODE_LABEL[listing.workMode] },
    ...(listing.location ? [{ icon: MapPin, text: listing.location }] : []),
    ...(listing.pay ? [{ icon: Banknote, text: listing.pay }] : []),
    ...(listing.closesOn
      ? [{ icon: CalendarClock, text: `${listing.open ? 'Apply by' : 'Closed'} ${formatDay(listing.closesOn)}` }]
      : []),
  ]
  return (
    <ul className={cn('flex flex-wrap gap-x-4 gap-y-1.5 text-label-sm text-ink-muted', className)}>
      {facts.map(({ icon: Icon, text }) => (
        <li key={text} className="flex items-center gap-1.5">
          <Icon aria-hidden className="size-3.5 shrink-0" />
          <span className="wrap-break-word">{text}</span>
        </li>
      ))}
    </ul>
  )
}
