import { useState } from 'react'
import { Briefcase, Plus, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAdminListings } from '@/api/queries'
import type { ListingStatus } from '@/api/types'
import { ListingKindBadge, ListingStatusBadge } from '@/components/marketplace'
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  Label,
  Pagination,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui'
import { formatDate } from '@/lib/format'

type ListTab = ListingStatus | 'all'

const TABS: { value: ListTab; label: string }[] = [
  { value: 'published', label: 'Open' },
  { value: 'draft', label: 'Drafts' },
  { value: 'closed', label: 'Closed' },
  { value: 'all', label: 'All' },
]

const EMPTY_COPY: Record<ListTab, string> = {
  published: 'No listings are open.',
  draft: 'No drafts.',
  closed: 'No listings have closed yet.',
  all: 'No listings yet.',
}

const isListTab = (value: string | null): value is ListTab => TABS.some((tab) => tab.value === value)

/** Marketplace listings for admins: drafts, open and closed, with applicant counts. */
export function MarketplaceListings() {
  const [params, setParams] = useSearchParams()
  const statusParam = params.get('status')
  const tab: ListTab = isListTab(statusParam) ? statusParam : 'published'
  const page = Math.max(1, Number(params.get('page')) || 1)
  const search = params.get('q') ?? ''
  const [searchText, setSearchText] = useState(search)
  const list = useAdminListings({ ...(tab === 'all' ? {} : { status: tab }), search, page })

  const changeView = (next: { tab?: ListTab; page?: number; search?: string }) => {
    const query = new URLSearchParams()
    const nextTab = next.tab ?? tab
    const nextSearch = (next.search ?? search).trim()
    if (nextTab !== 'published') query.set('status', nextTab)
    if (nextSearch) query.set('q', nextSearch)
    if ((next.page ?? 1) > 1) query.set('page', String(next.page))
    setParams(query, { replace: true })
  }

  return (
    <section aria-labelledby="marketplace-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="marketplace-heading" className="text-heading-md font-semibold text-ink">
            Marketplace
          </h2>
          <p className="pt-1 text-ui-md text-ink-muted">
            Post jobs, gigs, scholarships and expert services, and review who applies. New listings
            start as drafts.
          </p>
        </div>
        <Button asChild>
          <Link to="/admin/marketplace/new">
            <Plus aria-hidden className="size-4" />
            New listing
          </Link>
        </Button>
      </div>
      <form
        role="search"
        className="flex max-w-md gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          changeView({ search: searchText })
        }}
      >
        <Label htmlFor="listing-search" className="sr-only">
          Search listings
        </Label>
        <Input
          id="listing-search"
          type="search"
          placeholder="Search by title or organisation"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        <Button type="submit" variant="secondary" size="icon" aria-label="Search">
          <Search aria-hidden className="size-4" />
        </Button>
      </form>
      <Tabs value={tab} onValueChange={(value) => changeView({ tab: value as ListTab })}>
        <TabsList className="overflow-x-auto">
          {TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value} className="whitespace-nowrap">
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {list.isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : list.isError || !list.data ? (
        <ErrorState title="We could not load listings" error={list.error} onRetry={() => void list.refetch()} />
      ) : !list.data.items.length ? (
        <EmptyState
          title="Nothing here"
          description={EMPTY_COPY[tab]}
          icon={<Briefcase aria-hidden strokeWidth={1.5} />}
          action={
            <Button asChild variant="secondary" size="sm">
              <Link to="/admin/marketplace/new">New listing</Link>
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Listing</TableHead>
                <TableHead>Applicants</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last changed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.data.items.map((listing) => {
                const counts = listing.applicationCounts
                const active = counts.submitted + counts.shortlisted + counts.accepted + counts.not_selected
                return (
                  <TableRow key={listing.id}>
                    <TableCell className="max-w-96">
                      <Link
                        to={`/admin/marketplace/${listing.id}`}
                        className="font-semibold wrap-break-word text-ink hover:text-brand hover:underline"
                      >
                        {listing.title}
                      </Link>
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <ListingKindBadge kind={listing.kind} />
                        <span className="text-label-sm text-ink-muted">{listing.organisation}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-ink-muted">
                      {active}
                      {counts.submitted ? (
                        <span className="block text-label-xs">{counts.submitted} new</span>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      <ListingStatusBadge status={listing.status} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-ink-muted">{formatDate(listing.updatedAt)}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          <Pagination
            page={page}
            pageCount={Math.ceil(list.data.total / list.data.pageSize)}
            onPageChange={(next) => changeView({ page: next })}
            className="self-center"
          />
        </div>
      )}
    </section>
  )
}
