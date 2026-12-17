import { BookOpen, SearchX } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCourses } from '@/api/queries'
import { CourseCard, CourseCardSkeleton } from '@/components/course'
import { SiteHeader } from '@/components/layout'
import { Button, EmptyState, ErrorState, Pagination, SearchInput } from '@/components/ui'

/** `?page=` as a positive whole number, falling back to 1 for anything else. */
function pageFrom(value: string | null): number {
  const page = Number(value)
  return Number.isInteger(page) && page > 0 ? page : 1
}

/**
 * Public course catalogue. Search and page live in the URL, so results can be
 * shared, the back button works, and the site header search can link here.
 */
export function CoursesPage() {
  const [params, setParams] = useSearchParams()
  // The API caps search at 200 characters; a longer hand-edited URL is truncated rather than rejected.
  const search = (params.get('q') ?? '').trim().slice(0, 200)
  const page = pageFrom(params.get('page'))
  const courses = useCourses(search, page)

  const data = courses.data
  const pageCount = data ? Math.ceil(data.total / data.pageSize) : 0

  const goTo = (next: { q?: string; page?: number }) => {
    const q = next.q ?? search
    const nextParams = new URLSearchParams()
    if (q) nextParams.set('q', q)
    if (next.page && next.page > 1) nextParams.set('page', String(next.page))
    setParams(nextParams)
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="min-h-dvh bg-surface">
      <SiteHeader showSearch={false} />

      <main className="mx-auto max-w-[1217px] px-6 py-8">
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-heading-page font-bold text-ink">Explore courses</h1>
            <p className="pt-1 text-body-lg text-ink-muted">
              Practical courses that build skills you can use right away.
            </p>
          </div>

          <form
            role="search"
            className="w-full md:w-80"
            onSubmit={(event) => {
              event.preventDefault()
              const value = new FormData(event.currentTarget).get('q')
              goTo({ q: typeof value === 'string' ? value.trim() : '', page: 1 })
            }}
          >
            {/* Keyed on the active search so it resets when the URL changes. */}
            <SearchInput
              key={search}
              name="q"
              defaultValue={search}
              aria-label="Search courses"
              placeholder="Search courses..."
              maxLength={200}
            />
          </form>
        </header>

        <section aria-live="polite" className="pt-8">
          {courses.isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <CourseCardSkeleton key={index} />
              ))}
            </div>
          ) : courses.isError ? (
            <ErrorState
              title="We could not load courses"
              error={courses.error}
              onRetry={() => void courses.refetch()}
            />
          ) : !data || data.total === 0 ? (
            search ? (
              <EmptyState
                title={`No courses match "${search}"`}
                description="Try a shorter or different search term."
                icon={<SearchX aria-hidden strokeWidth={1.5} />}
                action={
                  <Button asChild variant="secondary" size="sm">
                    <Link to="/courses">Clear search</Link>
                  </Button>
                }
              />
            ) : (
              <EmptyState
                title="No courses published yet"
                description="New courses will appear here as soon as they are published."
                icon={<BookOpen aria-hidden strokeWidth={1.5} />}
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
                {data.total} {data.total === 1 ? 'course' : 'courses'}
                {search ? ` matching "${search}"` : ''}
              </p>
              <div className="grid gap-5 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.items.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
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
