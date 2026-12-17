import { BookOpen, ChevronRight, GraduationCap, Layers } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAcademies, useProgrammes } from '@/api/queries'
import type { Academy } from '@/api/types'
import { SiteHeader } from '@/components/layout'
import { Card, EmptyState, ErrorState, Skeleton } from '@/components/ui'
import { formatDuration } from '@/lib/format'
import { programmePath } from './paths'

/**
 * Public discovery by academy. Each academy lists its published programmes,
 * and each programme links to the courses it contains.
 */
export function AcademiesPage() {
  const academies = useAcademies()

  return (
    <div className="min-h-dvh bg-surface">
      <SiteHeader />

      <main className="mx-auto max-w-[1217px] px-6 py-8">
        <header>
          <h1 className="text-heading-page font-bold text-ink">Academies</h1>
          <p className="pt-1 text-body-lg text-ink-muted">
            Choose an academy, then a programme, to see the courses that make it up.
          </p>
        </header>

        <div aria-live="polite" className="flex flex-col gap-10 pt-8">
          {academies.isLoading ? (
            Array.from({ length: 2 }, (_, index) => <AcademySkeleton key={index} />)
          ) : academies.isError ? (
            <ErrorState
              title="We could not load academies"
              error={academies.error}
              onRetry={() => void academies.refetch()}
            />
          ) : !academies.data?.length ? (
            <EmptyState
              title="No academies published yet"
              description="Academies will appear here as soon as they are published."
              icon={<GraduationCap aria-hidden strokeWidth={1.5} />}
            />
          ) : (
            academies.data.map((academy) => <AcademySection key={academy.id} academy={academy} />)
          )}
        </div>
      </main>
    </div>
  )
}

function AcademySection({ academy }: { academy: Academy }) {
  const programmes = useProgrammes(academy.id)
  const headingId = `academy-${academy.id}`

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId} className="text-heading-section font-bold text-ink">
        {academy.name}
      </h2>
      {academy.description && (
        <p className="max-w-3xl pt-1 text-body-md text-ink-muted">{academy.description}</p>
      )}

      <div className="pt-4">
        {programmes.isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-36 rounded-lg" />
            ))}
          </div>
        ) : programmes.isError ? (
          <ErrorState
            title={`We could not load programmes for ${academy.name}`}
            error={programmes.error}
            onRetry={() => void programmes.refetch()}
          />
        ) : !programmes.data?.length ? (
          <EmptyState
            title="No programmes yet"
            description="This academy has no published programmes yet."
            icon={<Layers aria-hidden strokeWidth={1.5} />}
          />
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {programmes.data.map((programme) => (
              <li key={programme.id}>
                <Link
                  to={programmePath(academy.id, programme.id)}
                  className="group block h-full rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <Card className="flex h-full flex-col gap-3 rounded-lg p-5 transition-shadow group-hover:shadow-md">
                    <h3 className="text-heading-md font-semibold text-ink">{programme.title}</h3>
                    {programme.summary && (
                      <p className="line-clamp-3 text-ui-md text-ink-muted">{programme.summary}</p>
                    )}
                    <p className="mt-auto flex items-center gap-2 pt-2 text-label-sm text-ink-muted">
                      <BookOpen aria-hidden className="size-4" />
                      {programme.courseCount} {programme.courseCount === 1 ? 'course' : 'courses'}
                      {programme.durationMinutes > 0 && ` · ${formatDuration(programme.durationMinutes)}`}
                      <ChevronRight aria-hidden className="ml-auto size-4 text-brand" />
                    </p>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

function AcademySkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-7 w-64" />
      <Skeleton className="h-4 w-96 max-w-full" />
      <div className="grid gap-5 pt-2 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-36 rounded-lg" />
        ))}
      </div>
    </div>
  )
}
