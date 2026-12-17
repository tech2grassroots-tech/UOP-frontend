import { SearchX, Users } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useExperts } from '@/api/queries'
import type { ExpertSummary } from '@/api/types'
import { SiteHeader } from '@/components/layout'
import { Avatar, Button, Card, EmptyState, ErrorState, Pagination, SearchInput, Skeleton } from '@/components/ui'
import { useSession } from '@/features/auth'

function pageFrom(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

/**
 * Public directory of approved experts. Search and page live in the URL.
 * Built from the UI kit: the design file has no screen for it.
 */
export function ExpertsPage() {
  const { isSignedIn } = useSession()
  const [params, setParams] = useSearchParams()
  const search = (params.get('q') ?? '').trim().slice(0, 200)
  const page = pageFrom(params.get('page'))
  const experts = useExperts({ search, page })
  const data = experts.data
  const pageCount = data ? Math.ceil(data.total / data.pageSize) : 0

  const goTo = (next: { q?: string; page?: number }) => {
    const query = new URLSearchParams()
    const q = next.q ?? search
    if (q) query.set('q', q)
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
            <h1 className="text-heading-page font-bold text-ink">Experts</h1>
            <p className="pt-1 text-body-lg text-ink-muted">
              Practitioners approved by UOP to teach. Ask to connect with the ones you want to learn from.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {isSignedIn ? (
              <Button asChild variant="secondary">
                <Link to="/connections">My connections</Link>
              </Button>
            ) : null}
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
                aria-label="Search experts"
                placeholder="Search by name or title"
                maxLength={200}
              />
            </form>
          </div>
        </header>

        <section aria-live="polite" className="pt-6">
          {experts.isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-28 w-full rounded-md" />
              ))}
            </div>
          ) : experts.isError || !data ? (
            <ErrorState title="We could not load the experts" error={experts.error} onRetry={() => void experts.refetch()} />
          ) : data.total === 0 ? (
            search ? (
              <EmptyState
                title="No experts match your search"
                description="Try another name or title."
                icon={<SearchX aria-hidden strokeWidth={1.5} />}
                action={
                  <Button asChild variant="secondary" size="sm">
                    <Link to="/experts">Clear search</Link>
                  </Button>
                }
              />
            ) : (
              <EmptyState
                title="No experts yet"
                description="Approved experts appear here. In the meantime, explore the courses."
                icon={<Users aria-hidden strokeWidth={1.5} />}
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
                {data.total} {data.total === 1 ? 'expert' : 'experts'}
              </p>
              <ul className="grid gap-5 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.items.map((expert) => (
                  <li key={expert.id}>
                    <ExpertCard expert={expert} />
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

function ExpertCard({ expert }: { expert: ExpertSummary }) {
  return (
    <Card className="relative flex h-full items-center gap-4 p-5 transition-shadow focus-within:shadow-card hover:shadow-card">
      <Avatar size="lg" name={expert.name} src={expert.avatarUrl} />
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="text-heading-md font-semibold wrap-break-word text-ink">
          {/* The whole card is clickable through this link's overlay. */}
          <Link to={`/experts/${expert.id}`} className="after:absolute after:inset-0 hover:text-brand">
            {expert.name}
          </Link>
        </h2>
        <p className="text-ui-md wrap-break-word text-ink-muted">{expert.title}</p>
        <p className="pt-1 text-label-sm text-ink-muted">
          {expert.courseCount === 0
            ? 'No published courses yet'
            : `${expert.courseCount} published ${expert.courseCount === 1 ? 'course' : 'courses'}`}
        </p>
      </div>
    </Card>
  )
}
