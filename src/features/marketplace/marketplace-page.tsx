import { Briefcase, SearchX } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useListings } from '@/api/queries'
import type { ListingKind, ListingSummary, WorkMode } from '@/api/types'
import { SiteHeader } from '@/components/layout'
import {
  LISTING_KIND_LABEL,
  ListingFacts,
  ListingKindBadge,
  WORK_MODE_LABEL,
} from '@/components/marketplace'
import {
  Avatar,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Pagination,
  SearchInput,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui'
import { useSession } from '@/features/auth'

const KINDS = Object.keys(LISTING_KIND_LABEL) as ListingKind[]
const MODES = Object.keys(WORK_MODE_LABEL) as WorkMode[]
const ANY = 'any'

const isKind = (value: string | null): value is ListingKind => KINDS.includes(value as ListingKind)
const isMode = (value: string | null): value is WorkMode => MODES.includes(value as WorkMode)

function pageFrom(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

/**
 * Public marketplace: open jobs, gigs, scholarships and expert services.
 * Filters and page live in the URL. Built from the UI kit: the design file
 * draws Marketplace in the navigation but has no screen for it yet.
 */
export function MarketplacePage() {
  const { isSignedIn } = useSession()
  const [params, setParams] = useSearchParams()
  const search = (params.get('q') ?? '').trim().slice(0, 200)
  const kindParam = params.get('kind')
  const modeParam = params.get('mode')
  const kind = isKind(kindParam) ? kindParam : undefined
  const workMode = isMode(modeParam) ? modeParam : undefined
  const page = pageFrom(params.get('page'))
  const listings = useListings({ kind, workMode, search, page })
  const data = listings.data
  const pageCount = data ? Math.ceil(data.total / data.pageSize) : 0
  const filtered = Boolean(search || kind || workMode)

  const goTo = (next: { q?: string; kind?: ListingKind | null; mode?: WorkMode | null; page?: number }) => {
    const query = new URLSearchParams()
    const q = next.q ?? search
    const nextKind = next.kind === undefined ? kind : next.kind
    const nextMode = next.mode === undefined ? workMode : next.mode
    if (q) query.set('q', q)
    if (nextKind) query.set('kind', nextKind)
    if (nextMode) query.set('mode', nextMode)
    if (next.page && next.page > 1) query.set('page', String(next.page))
    setParams(query)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="min-h-dvh bg-surface">
      <SiteHeader showSearch={false} />

      <main className="mx-auto max-w-[1217px] px-6 py-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-heading-page font-bold text-ink">Marketplace</h1>
            <p className="pt-1 text-body-lg text-ink-muted">
              Jobs, gigs, scholarships and expert services, posted by the UOP team.
            </p>
          </div>
          {isSignedIn ? (
            <Button asChild variant="secondary">
              <Link to="/marketplace/applications">My applications</Link>
            </Button>
          ) : null}
        </header>

        <div className="flex flex-col gap-4 pt-6 lg:flex-row lg:items-center lg:justify-between">
          <Tabs value={kind ?? ANY} onValueChange={(value) => goTo({ kind: isKind(value) ? value : null, page: 1 })}>
            <TabsList className="overflow-x-auto">
              <TabsTrigger value={ANY} className="whitespace-nowrap">
                All
              </TabsTrigger>
              {KINDS.map((value) => (
                <TabsTrigger key={value} value={value} className="whitespace-nowrap">
                  {LISTING_KIND_LABEL[value]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Select value={workMode ?? ANY} onValueChange={(value) => goTo({ mode: isMode(value) ? value : null, page: 1 })}>
              <SelectTrigger aria-label="Work mode" className="sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>Any work mode</SelectItem>
                {MODES.map((value) => (
                  <SelectItem key={value} value={value}>
                    {WORK_MODE_LABEL[value]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <form
              role="search"
              className="w-full sm:w-72"
              onSubmit={(event) => {
                event.preventDefault()
                const value = new FormData(event.currentTarget).get('q')
                goTo({ q: typeof value === 'string' ? value.trim() : '', page: 1 })
              }}
            >
              <SearchInput
                key={search}
                name="q"
                defaultValue={search}
                aria-label="Search the marketplace"
                placeholder="Search by title or organisation"
                maxLength={200}
              />
            </form>
          </div>
        </div>

        <section aria-live="polite" className="pt-6">
          {listings.isLoading ? (
            <div className="grid gap-5 md:grid-cols-2">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-44 w-full rounded-md" />
              ))}
            </div>
          ) : listings.isError || !data ? (
            <ErrorState
              title="We could not load the marketplace"
              error={listings.error}
              onRetry={() => void listings.refetch()}
            />
          ) : data.total === 0 ? (
            filtered ? (
              <EmptyState
                title="Nothing matches these filters"
                description="Try another type, work mode or search term."
                icon={<SearchX aria-hidden strokeWidth={1.5} />}
                action={
                  <Button asChild variant="secondary" size="sm">
                    <Link to="/marketplace">Clear filters</Link>
                  </Button>
                }
              />
            ) : (
              <EmptyState
                title="No open opportunities right now"
                description="New jobs, gigs and scholarships appear here as soon as they are posted."
                icon={<Briefcase aria-hidden strokeWidth={1.5} />}
                action={
                  <Button asChild variant="secondary" size="sm">
                    <Link to="/courses">Explore courses</Link>
                  </Button>
                }
              />
            )
          ) : data.items.length === 0 ? (
            <EmptyState
              title="This page is empty"
              description={`There are only ${pageCount} ${pageCount === 1 ? 'page' : 'pages'} of results.`}
              action={
                <Button variant="secondary" size="sm" onClick={() => goTo({ page: 1 })}>
                  Go to the first page
                </Button>
              }
            />
          ) : (
            <>
              <p className="text-label-sm text-ink-muted">
                {data.total} open {data.total === 1 ? 'opportunity' : 'opportunities'}
              </p>
              <ul className="grid gap-5 pt-4 md:grid-cols-2">
                {data.items.map((listing) => (
                  <li key={listing.id}>
                    <ListingCard listing={listing} />
                  </li>
                ))}
              </ul>
              <Pagination
                className="justify-center pt-8"
                page={page}
                pageCount={pageCount}
                onPageChange={(next) => goTo({ page: next })}
              />
            </>
          )}
        </section>
      </main>
    </div>
  )
}

function ListingCard({ listing }: { listing: ListingSummary }) {
  return (
    <Card className="relative flex h-full flex-col gap-3 p-5 transition-shadow focus-within:shadow-card hover:shadow-card">
      <div className="flex items-center justify-between gap-3">
        <ListingKindBadge kind={listing.kind} />
      </div>
      <div>
        <h2 className="text-heading-md font-semibold wrap-break-word text-ink">
          {/* The whole card is clickable through this link's overlay. */}
          <Link to={`/marketplace/${listing.id}`} className="after:absolute after:inset-0 hover:text-brand">
            {listing.title}
          </Link>
        </h2>
        <p className="pt-0.5 text-ui-md text-ink-muted">{listing.organisation}</p>
      </div>
      <p className="text-ui-md wrap-break-word text-ink-muted">{listing.summary}</p>
      {listing.expert ? (
        <div className="flex items-center gap-2">
          <Avatar size="sm" name={listing.expert.name} src={listing.expert.avatarUrl} />
          <span className="text-label-sm text-ink">{listing.expert.name}</span>
        </div>
      ) : null}
      <ListingFacts listing={listing} className="mt-auto pt-1" />
    </Card>
  )
}
