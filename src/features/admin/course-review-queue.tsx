import { NotebookPen } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCourseSubmissions } from '@/api/queries'
import type { CourseSubmissionStatus } from '@/api/types'
import { CourseSubmissionBadge } from '@/components/course'
import {
  Badge,
  EmptyState,
  ErrorState,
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

type ReviewTab = CourseSubmissionStatus | 'all'

const TABS: { value: ReviewTab; label: string }[] = [
  { value: 'pending', label: 'Waiting for review' },
  { value: 'changes_requested', label: 'Changes requested' },
  { value: 'approved', label: 'Approved' },
  { value: 'all', label: 'All' },
]

const EMPTY_COPY: Record<ReviewTab, string> = {
  pending: 'No courses are waiting for review.',
  changes_requested: 'No experts are making changes.',
  approved: 'No courses have been approved yet.',
  all: 'No expert has sent a course yet.',
}

const isReviewTab = (value: string | null): value is ReviewTab => TABS.some((tab) => tab.value === value)

/** Courses experts sent for review: oldest waiting first, decided ones newest first. */
export function CourseReviews() {
  const [params, setParams] = useSearchParams()
  const statusParam = params.get('status')
  const tab: ReviewTab = isReviewTab(statusParam) ? statusParam : 'pending'
  const page = Math.max(1, Number(params.get('page')) || 1)
  const queue = useCourseSubmissions(tab === 'all' ? '' : tab, page)

  const changeView = (next: { tab?: ReviewTab; page?: number }) => {
    const search = new URLSearchParams()
    const nextTab = next.tab ?? tab
    if (nextTab !== 'pending') search.set('status', nextTab)
    if ((next.page ?? 1) > 1) search.set('page', String(next.page))
    setParams(search, { replace: true })
  }

  return (
    <section aria-labelledby="course-reviews-heading" className="flex flex-col gap-4">
      <h2 id="course-reviews-heading" className="text-heading-md font-semibold text-ink">
        Course reviews
      </h2>
      <Tabs value={tab} onValueChange={(value) => changeView({ tab: value as ReviewTab })}>
        <TabsList className="overflow-x-auto">
          {TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value} className="whitespace-nowrap">
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {queue.isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : queue.isError || !queue.data ? (
        <ErrorState title="We could not load course reviews" error={queue.error} onRetry={() => void queue.refetch()} />
      ) : !queue.data.items.length ? (
        <EmptyState
          title="Nothing here"
          description={EMPTY_COPY[tab]}
          icon={<NotebookPen aria-hidden strokeWidth={1.5} />}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Expert</TableHead>
                <TableHead>Sent</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {queue.data.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <Link
                      to={`/admin/course-submissions/${item.id}`}
                      className="font-semibold wrap-break-word text-ink hover:text-brand hover:underline"
                    >
                      {item.title}
                    </Link>
                    <div className="pt-1">
                      <Badge variant="neutral" size="sm">
                        {item.isUpdate ? 'Edit' : 'New course'}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell className="text-ink-muted">
                    {item.author ? (
                      <>
                        <span className="text-ink">{item.author.name}</span>
                        <p className="text-label-sm">{item.author.email}</p>
                      </>
                    ) : (
                      'Account deleted'
                    )}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-ink-muted">{formatDate(item.submittedAt)}</TableCell>
                  <TableCell>
                    <CourseSubmissionBadge status={item.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination
            page={page}
            pageCount={Math.ceil(queue.data.total / queue.data.pageSize)}
            onPageChange={(next) => changeView({ page: next })}
            className="self-center"
          />
        </div>
      )}
    </section>
  )
}
