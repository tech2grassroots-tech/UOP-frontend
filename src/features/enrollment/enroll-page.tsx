
import { ArrowLeft, CheckCircle2, LockKeyhole } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCourse, useEnroll } from '@/api/queries'
import { Button, Card, ErrorState, Skeleton, toast } from '@/components/ui'
import { SiteHeader } from '@/components/layout'
import { formatCurrency } from '@/lib/format'

export function EnrollPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()

  const course = useCourse(slug)
  const enroll = useEnroll()

  const isFree = course.data?.price.amount === 0

  const handleEnroll = () => {
    if (!course.data || !isFree) return

    enroll.mutate(course.data.id, {
      onSuccess: () => {
        toast.success('You are enrolled. Your first lesson is ready.')
        navigate('/dashboard')
      },
      onError: () => {
        toast.error('We could not complete your enrollment. Please try again.')
      },
    })
  }

  return (
    <div className="min-h-dvh bg-surface">
      <SiteHeader />

      <div className="border-b border-border">
        <div className="mx-auto max-w-[1217px] px-6 py-2.5">
          <Link
            to={`/courses/${slug}`}
            className="inline-flex items-center gap-2 text-label-sm font-medium text-ink-muted hover:text-ink"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Back to course
          </Link>
        </div>
      </div>

      <main className="mx-auto max-w-[760px] px-6 py-10">
        <h1 className="text-heading-page font-bold text-ink">
          Complete your enrollment
        </h1>

        {course.isLoading ? (
          <div className="flex flex-col gap-4 pt-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : course.isError ? (
          <div className="pt-6">
            <ErrorState
              error={course.error}
              onRetry={() => void course.refetch()}
            />
          </div>
        ) : course.data ? (
          <div className="flex flex-col gap-5 pt-6">
            <Card className="flex flex-col gap-4 p-5">
              <div>
                <p className="text-label-sm font-medium text-ink-muted">
                  COURSE
                </p>
                <h2 className="pt-1 text-heading-md font-semibold text-ink">
                  {course.data.title}
                </h2>
                <p className="pt-1 text-ui-md text-ink-muted">
                  Instructor: {course.data.instructorName}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-ui-md text-ink-muted">
                  Course price
                </span>
                <span className="text-heading-md font-bold text-ink">
                  {formatCurrency(
                    course.data.price.amount,
                    course.data.price.currency,
                  )}
                </span>
              </div>
            </Card>

            {isFree ? (
              <Card className="flex flex-col gap-4 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    aria-hidden
                    className="mt-0.5 size-5 shrink-0 text-success"
                  />
                  <div>
                    <h2 className="text-heading-md font-semibold text-ink">
                      This course is free
                    </h2>
                    <p className="pt-1 text-ui-md text-ink-muted">
                      Enroll now to get access to the course lessons and start
                      learning.
                    </p>
                  </div>
                </div>

                <Button
                  fullWidth
                  onClick={handleEnroll}
                  isLoading={enroll.isPending}
                  disabled={enroll.isPending}
                >
                  Enroll for free
                </Button>
              </Card>
            ) : (
              <Card className="flex flex-col gap-4 p-5">
                <div className="flex items-start gap-3">
                  <LockKeyhole
                    aria-hidden
                    className="mt-0.5 size-5 shrink-0 text-ink-muted"
                  />
                  <div>
                    <h2 className="text-heading-md font-semibold text-ink">
                      Payment checkout is not available yet
                    </h2>
                    <p className="pt-1 text-ui-md text-ink-muted">
                      This is a paid course. Online payment and paid enrollment
                      are still being integrated. You won't be charged through
                      this page.
                    </p>
                  </div>
                </div>

                <Button
                  fullWidth
                  variant="secondary"
                  onClick={() => navigate(`/courses/${slug}`)}
                >
                  Return to course
                </Button>
              </Card>
            )}
          </div>
        ) : null}
      </main>
    </div>
  )
}
