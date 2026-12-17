import { Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Card, Skeleton } from '@/components/ui'
import { formatCurrency } from '@/lib/format'
import type { CourseLevel, CourseSummary } from '@/api/types'

const LEVEL_TONE: Record<CourseLevel, 'success' | 'brand' | 'dark'> = {
  Beginner: 'success',
  Intermediate: 'brand',
  Advanced: 'dark',
}

/**
 * Course tile used wherever courses are listed: the dashboard's
 * recommendations and the catalogue. Links to the course details page.
 */
export function CourseCard({ course }: { course: CourseSummary }) {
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
            {course.rating !== undefined ? (
              <span className="flex items-center gap-1 text-label-sm font-semibold text-ink">
                <Star aria-hidden className="size-3.5 fill-[#F5A623] text-[#F5A623]" />
                {course.rating.toFixed(1)}
              </span>
            ) : (
              <span className="text-label-sm text-ink-muted">No ratings yet</span>
            )}
            <span className="text-ui-md font-semibold text-ink">
              {course.price.amount === 0
                ? 'Free'
                : formatCurrency(course.price.amount, course.price.currency)}
            </span>
          </div>
        </div>
      </Link>
    </Card>
  )
}

export function CourseCardSkeleton() {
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
