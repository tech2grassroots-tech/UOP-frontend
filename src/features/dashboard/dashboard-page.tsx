import { ArrowRight, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Progress,
  Skeleton,
} from '@/components/ui'
import { LearnerShell } from './learner-shell'
import { useInProgress, useProfile, useRecommended } from '@/api/queries'
import { formatCurrency } from '@/lib/format'
import type { CourseLevel, CourseSummary } from '@/api/types'

const LEVEL_TONE: Record<CourseLevel, 'success' | 'brand' | 'dark'> = {
  Beginner: 'success',
  Intermediate: 'brand',
  Advanced: 'dark',
}

function CourseCard({ course }: { course: CourseSummary }) {
  return (
    <Card className="overflow-hidden rounded-lg">
      <Link to={`/courses/${course.slug}`} className="block">
        <div className="relative aspect-[298/139] w-full overflow-hidden bg-avatar">
          {course.thumbnailUrl ? (
            <img
              src={course.thumbnailUrl}
              alt=""
              className="size-full object-cover"
              loading="lazy"
            />
          ) : null}
          <Badge
            variant={LEVEL_TONE[course.level]}
            size="sm"
            className="absolute top-3 left-3 uppercase"
          >
            {course.level}
          </Badge>
        </div>
        <div className="flex flex-col gap-1 p-4">
          <p className="text-ui-md font-semibold text-ink">{course.title}</p>
          <p className="text-label-sm font-normal text-ink-muted">{course.instructorName}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="flex items-center gap-1 text-label-sm font-semibold text-ink">
              <Star aria-hidden className="size-3.5 fill-[#F5A623] text-[#F5A623]" />
              {course.rating?.toFixed(1)}
            </span>
            <span className="text-ui-md font-semibold text-ink">
              {formatCurrency(course.price.amount, course.price.currency)}
            </span>
          </div>
        </div>
      </Link>
    </Card>
  )
}

function CourseCardSkeleton() {
  return (
    <Card className="overflow-hidden rounded-lg">
      <Skeleton className="aspect-[298/139] w-full rounded-none" />
      <div className="flex flex-col gap-2 p-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
        <div className="mt-2 flex items-center justify-between">
          <Skeleton className="h-4 w-10" />
          <Skeleton className="h-5 w-20" />
        </div>
      </div>
    </Card>
  )
}

export function DashboardPage() {
  const profile = useProfile()
  const inProgress = useInProgress()
  const recommended = useRecommended()

  const firstName = profile.data?.firstName

  return (
    <LearnerShell>
      <header>
        <h1 className="text-heading-page font-bold text-ink">
          {profile.isLoading ? (
            <Skeleton className="h-9 w-72" />
          ) : (
            <>Welcome back, {firstName ?? 'learner'} 👋</>
          )}
        </h1>
        <p className="pt-1 text-body-lg text-ink-muted">
          You&rsquo;re one lesson away from building something that matters.
        </p>
      </header>

      <section className="pt-8">
        <h2 className="text-heading-section font-semibold text-ink">In Progress</h2>
        <div className="pt-4">
          {inProgress.isLoading ? (
            <Card className="flex items-center gap-5 rounded-lg p-5">
              <Skeleton className="h-[85px] w-[119px] shrink-0" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-5 w-64" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-2 w-full" />
              </div>
              <Skeleton className="h-11 w-36 shrink-0" />
            </Card>
          ) : inProgress.isError ? (
            <ErrorState error={inProgress.error} onRetry={() => void inProgress.refetch()} />
          ) : inProgress.data?.length ? (
            <div className="flex flex-col gap-4">
              {inProgress.data.map(({ course, enrollment }) => (
                <Card
                  key={course.id}
                  className="flex flex-col gap-5 rounded-lg p-5 sm:flex-row sm:items-center"
                >
                  <div className="h-[85px] w-full shrink-0 overflow-hidden rounded-sm bg-avatar sm:w-[119px]">
                    {course.thumbnailUrl ? (
                      <img src={course.thumbnailUrl} alt="" className="size-full object-cover" />
                    ) : null}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="text-heading-md font-semibold text-ink">{course.title}</p>
                    <p className="text-ui-md text-ink-muted">{course.instructorName}</p>
                    <div className="flex items-center gap-3 pt-3">
                      <Progress value={enrollment.progress} className="min-w-0 flex-1" />
                      <span className="shrink-0 text-label-sm font-medium text-ink-muted">
                        {enrollment.progress}%
                      </span>
                    </div>
                  </div>

                  <Button asChild className="shrink-0">
                    {/* /learn with no lesson resolves to the first unfinished one. */}
                    <Link to={`/courses/${course.slug}/learn`}>
                      {enrollment.progress > 0 ? 'Continue Learning' : 'Start Learning'}
                    </Link>
                  </Button>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Nothing in progress"
              description="Enroll in a course and it will show up here so you can pick up where you left off."
              action={
                <Button asChild variant="secondary" size="sm">
                  <Link to="/courses">Browse courses</Link>
                </Button>
              }
            />
          )}
        </div>
      </section>

      <section className="pt-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-heading-section font-semibold text-ink">Recommended for You</h2>
          <Button asChild variant="link">
            <Link to="/courses">
              Browse all
              <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-5 pt-4 sm:grid-cols-2 xl:grid-cols-3">
          {recommended.isLoading ? (
            <>
              <CourseCardSkeleton />
              <CourseCardSkeleton />
              <CourseCardSkeleton />
            </>
          ) : recommended.isError ? (
            <div className="sm:col-span-2 xl:col-span-3">
              <ErrorState error={recommended.error} onRetry={() => void recommended.refetch()} />
            </div>
          ) : recommended.data?.length ? (
            recommended.data.map((course) => <CourseCard key={course.id} course={course} />)
          ) : (
            <div className="sm:col-span-2 xl:col-span-3">
              <EmptyState
                title="No recommendations yet"
                description="Finish a lesson or two and we will start suggesting what to take next."
              />
            </div>
          )}
        </div>
      </section>
    </LearnerShell>
  )
}
