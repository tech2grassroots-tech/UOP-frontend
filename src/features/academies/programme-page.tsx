import { BookOpen, Layers } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useAcademies, useCourses, useProgrammes } from '@/api/queries'
import { CourseCard, CourseCardSkeleton } from '@/components/course'
import { SiteHeader } from '@/components/layout'
import { Breadcrumb, Button, EmptyState, ErrorState, Pagination, Skeleton } from '@/components/ui'
import { formatDuration } from '@/lib/format'

function pageFrom(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

/**
 * One programme: its summary and its published courses, in the order the
 * programme sets. Unknown or unpublished programmes show a not-found state.
 */
export function ProgrammePage() {
  const { academyId = '', programmeId = '' } = useParams()
  const academies = useAcademies()
  const programmes = useProgrammes(academyId)
  const academy = academies.data?.find((item) => item.id === academyId)
  const programme = programmes.data?.find((item) => item.id === programmeId)

  const headerLoading = academies.isLoading || programmes.isLoading
  const headerError = academies.isError ? academies : programmes.isError ? programmes : undefined

  return (
    <div className="min-h-dvh bg-surface">
      <SiteHeader />

      <main className="mx-auto max-w-[1217px] px-6 py-8">
        {headerLoading ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-8 w-80 max-w-full" />
            <Skeleton className="h-4 w-full max-w-xl" />
          </div>
        ) : headerError ? (
          <ErrorState
            title="We could not load this programme"
            error={headerError.error}
            onRetry={() => void headerError.refetch()}
          />
        ) : !academy || !programme ? (
          <EmptyState
            title="Programme not found"
            description="It may have been removed or not yet published."
            icon={<Layers aria-hidden strokeWidth={1.5} />}
            action={
              <Button asChild variant="secondary" size="sm">
                <Link to="/academies">Browse academies</Link>
              </Button>
            }
          />
        ) : (
          <>
            <Breadcrumb
              items={[
                { label: 'Academies', href: '/academies' },
                { label: academy.name, href: '/academies' },
                { label: programme.title },
              ]}
            />
            <header className="pt-4">
              <h1 className="text-heading-page font-bold text-ink">{programme.title}</h1>
              {programme.summary && (
                <p className="max-w-3xl pt-1 text-body-lg text-ink-muted">{programme.summary}</p>
              )}
              <p className="flex items-center gap-2 pt-3 text-label-sm text-ink-muted">
                <BookOpen aria-hidden className="size-4" />
                {programme.courseCount} {programme.courseCount === 1 ? 'course' : 'courses'}
                {programme.durationMinutes > 0 && ` · ${formatDuration(programme.durationMinutes)}`}
              </p>
            </header>

            <ProgrammeCourses programmeId={programme.id} />
          </>
        )}
      </main>
    </div>
  )
}

/** The programme's courses, paged through `?page=`. */
function ProgrammeCourses({ programmeId }: { programmeId: string }) {
  const [params, setParams] = useSearchParams()
  const page = pageFrom(params.get('page'))
  const courses = useCourses('', page, programmeId)

  const data = courses.data
  const pageCount = data ? Math.ceil(data.total / data.pageSize) : 0
  const goTo = (next: number) => {
    setParams(next > 1 ? { page: String(next) } : {})
    window.scrollTo({ top: 0 })
  }

  return (
    <section aria-live="polite" aria-label="Courses in this programme" className="pt-8">
      {courses.isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <CourseCardSkeleton key={index} />
          ))}
        </div>
      ) : courses.isError ? (
        <ErrorState
          title="We could not load this programme's courses"
          error={courses.error}
          onRetry={() => void courses.refetch()}
        />
      ) : !data || data.total === 0 ? (
        <EmptyState
          title="No courses yet"
          description="Courses will appear here as soon as they are published."
          icon={<BookOpen aria-hidden strokeWidth={1.5} />}
          action={
            <Button asChild variant="secondary" size="sm">
              <Link to="/courses">Explore all courses</Link>
            </Button>
          }
        />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="This page is empty"
          description={`There are only ${pageCount} ${pageCount === 1 ? 'page' : 'pages'} of courses.`}
          action={
            <Button variant="secondary" size="sm" onClick={() => goTo(1)}>
              Go to the first page
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
          <Pagination
            className="justify-center pt-8"
            page={page}
            pageCount={pageCount}
            onPageChange={goTo}
          />
        </>
      )}
    </section>
  )
}
