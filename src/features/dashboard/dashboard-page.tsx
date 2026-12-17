import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Progress,
  Skeleton,
} from '@/components/ui'
import { CourseCard, CourseCardSkeleton } from '@/components/course'
import { LearnerShell } from './learner-shell'
import { useInProgress, useProfile, useRecommended } from '@/api/queries'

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
          ) : profile.isError ? (
            'Welcome back'
          ) : (
            <>Welcome back, {firstName ?? 'learner'} </>
          )}
        </h1>
        {profile.isError ? (
          <div className="pt-3">
            <ErrorState
              title="We could not load your profile details"
              error={profile.error}
              onRetry={() => void profile.refetch()}
            />
          </div>
        ) : null}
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
