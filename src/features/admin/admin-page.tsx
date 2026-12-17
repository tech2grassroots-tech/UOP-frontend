import { ClipboardCheck } from 'lucide-react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useExpertApplications } from '@/api/queries'
import type { ExpertApplicationStatus } from '@/api/types'
import { ExpertStatusBadge } from '@/components/expert'
import {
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
import { LearnerShell } from '@/features/dashboard/learner-shell'
import { CourseReviews } from './course-review-queue'
import { MarketplaceListings } from './marketplace-listings'
import { PublishedCourses } from './published-courses'

type QueueTab = ExpertApplicationStatus | 'all'

const TABS: { value: QueueTab; label: string }[] = [
  { value: 'submitted', label: 'Waiting for review' },
  { value: 'changes_requested', label: 'Changes requested' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Not approved' },
  { value: 'all', label: 'All' },
]

const EMPTY_COPY: Record<QueueTab, string> = {
  submitted: 'No applications are waiting for review.',
  changes_requested: 'No applicants are making changes.',
  approved: 'No applications have been approved yet.',
  rejected: 'No applications have been turned down.',
  withdrawn: 'No applications have been withdrawn.',
  expired: 'No applications have expired.',
  all: 'No one has applied yet.',
}

const isQueueTab = (value: string | null): value is QueueTab =>
  TABS.some((tab) => tab.value === value)

type AdminSection = 'experts' | 'courses' | 'published' | 'marketplace'

/** Each admin section has its own address, which the admin sidebar links to. */
const SECTION_PATHS: Record<AdminSection, string> = {
  experts: '/admin/expert-applications',
  courses: '/admin/course-submissions',
  published: '/admin/courses',
  marketplace: '/admin/marketplace',
}

const isSection = (value: string | null): value is AdminSection =>
  value !== null && value in SECTION_PATHS

/**
 * `/admin` and the old `/admin?section=...` links. Sends them to the section's
 * own address, keeping any status, search or page in the query.
 */
export function AdminIndexRedirect() {
  const [params] = useSearchParams()
  const section = params.get('section')
  const rest = new URLSearchParams(params)
  rest.delete('section')
  const query = rest.toString()
  const path = SECTION_PATHS[isSection(section) ? section : 'experts']
  return <Navigate to={query ? `${path}?${query}` : path} replace />
}

/**
 * One admin section. Only admins reach it (RequireRole, and the API checks again).
 * The section is chosen from the sidebar; its status tab and page live in the URL.
 */
function AdminPage({ section }: { section: AdminSection }) {
  return (
    <LearnerShell>
      <div className="flex flex-col gap-6">
        <header>
          <h1 className="text-heading-page font-bold text-ink">Admin</h1>
          <p className="pt-1 text-body-lg text-ink-muted">
            Review expert applications and courses, manage published courses and run the marketplace.
          </p>
        </header>

        {section === 'experts' ? <ExpertApplications /> : null}
        {section === 'courses' ? <CourseReviews /> : null}
        {section === 'published' ? <PublishedCourses /> : null}
        {section === 'marketplace' ? <MarketplaceListings /> : null}
      </div>
    </LearnerShell>
  )
}

/** `/admin/expert-applications` */
export const AdminExpertApplicationsPage = () => <AdminPage section="experts" />
/** `/admin/course-submissions` */
export const AdminCourseReviewsPage = () => <AdminPage section="courses" />
/** `/admin/courses`: published courses and takedowns */
export const AdminPublishedCoursesPage = () => <AdminPage section="published" />
/** `/admin/marketplace` */
export const AdminMarketplacePage = () => <AdminPage section="marketplace" />

function ExpertApplications() {
  const [params, setParams] = useSearchParams()
  const statusParam = params.get('status')
  const tab: QueueTab = isQueueTab(statusParam) ? statusParam : 'submitted'
  const page = Math.max(1, Number(params.get('page')) || 1)

  const changeView = (next: { tab?: QueueTab; page?: number }) => {
    const nextTab = next.tab ?? tab
    const nextPage = next.page ?? 1
    const search = new URLSearchParams()
    if (nextTab !== 'submitted') search.set('status', nextTab)
    if (nextPage > 1) search.set('page', String(nextPage))
    setParams(search, { replace: true })
  }

  return (
    <section aria-labelledby="expert-applications-heading" className="flex flex-col gap-4">
      <h2 id="expert-applications-heading" className="text-heading-md font-semibold text-ink">
        Expert applications
      </h2>
      <Tabs value={tab} onValueChange={(value) => changeView({ tab: value as QueueTab })}>
        <TabsList className="overflow-x-auto">
          {TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value} className="whitespace-nowrap">
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <ApplicationQueue tab={tab} page={page} onPageChange={(next) => changeView({ page: next })} />
    </section>
  )
}

function ApplicationQueue({
  tab,
  page,
  onPageChange,
}: {
  tab: QueueTab
  page: number
  onPageChange: (page: number) => void
}) {
  const queue = useExpertApplications(tab === 'all' ? '' : tab, page)

  if (queue.isLoading) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </div>
    )
  }

  if (queue.isError || !queue.data) {
    return (
      <ErrorState
        title="We could not load applications"
        error={queue.error}
        onRetry={() => void queue.refetch()}
      />
    )
  }

  const { items, total, pageSize } = queue.data
  if (!items.length) {
    return (
      <EmptyState
        title="Nothing here"
        description={EMPTY_COPY[tab]}
        icon={<ClipboardCheck aria-hidden strokeWidth={1.5} />}
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Applicant</TableHead>
            <TableHead>Expertise</TableHead>
            <TableHead>Submitted</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                <Link
                  to={`/admin/expert-applications/${item.id}`}
                  className="font-semibold text-ink hover:text-brand hover:underline"
                >
                  {item.applicant.name}
                </Link>
                <p className="text-label-sm text-ink-muted">{item.applicant.email}</p>
              </TableCell>
              <TableCell className="max-w-64 text-ink-muted">{item.expertise.join(', ')}</TableCell>
              <TableCell className="whitespace-nowrap text-ink-muted">
                {formatDate(item.submittedAt)}
              </TableCell>
              <TableCell>
                <ExpertStatusBadge status={item.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pagination
        page={page}
        pageCount={Math.ceil(total / pageSize)}
        onPageChange={onPageChange}
        className="self-center"
      />
    </div>
  )
}
