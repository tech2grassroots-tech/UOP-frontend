import { useState } from 'react'
import { BookOpen, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAdminCourses, useRestoreCourse, useTakeDownCourse } from '@/api/queries'
import { COURSE_LIMITS, type AdminCourse, type CourseListStatus, type CourseTakedownKind } from '@/api/types'
import { TakedownBadge } from '@/components/course'
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Label,
  Pagination,
  RadioGroup,
  RadioGroupItem,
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
  Textarea,
  toast,
} from '@/components/ui'
import { formatDate } from '@/lib/format'
import { errorMessage, isApiError } from '@/lib/http'

type ListTab = CourseListStatus | 'all'

const TABS: { value: ListTab; label: string }[] = [
  { value: 'live', label: 'Live' },
  { value: 'hidden', label: 'Hidden' },
  { value: 'access_removed', label: 'Access removed' },
  { value: 'all', label: 'All' },
]

const EMPTY_COPY: Record<ListTab, string> = {
  live: 'No live courses match.',
  hidden: 'No courses are hidden.',
  access_removed: 'No courses have had access removed.',
  all: 'No published courses match.',
}

const isListTab = (value: string | null): value is ListTab => TABS.some((tab) => tab.value === value)

/** Published courses, with takedown and restore. Nothing here deletes data. */
export function PublishedCourses() {
  const [params, setParams] = useSearchParams()
  const statusParam = params.get('status')
  const tab: ListTab = isListTab(statusParam) ? statusParam : 'live'
  const page = Math.max(1, Number(params.get('page')) || 1)
  const search = params.get('q') ?? ''
  const [searchText, setSearchText] = useState(search)
  const list = useAdminCourses(tab === 'all' ? '' : tab, search, page)
  const [acting, setActing] = useState<{ course: AdminCourse; action: 'takedown' | 'restore' } | null>(null)

  const changeView = (next: { tab?: ListTab; page?: number; search?: string }) => {
    const query = new URLSearchParams()
    const nextTab = next.tab ?? tab
    const nextSearch = (next.search ?? search).trim()
    if (nextTab !== 'live') query.set('status', nextTab)
    if (nextSearch) query.set('q', nextSearch)
    if ((next.page ?? 1) > 1) query.set('page', String(next.page))
    setParams(query, { replace: true })
  }

  return (
    <section aria-labelledby="published-courses-heading" className="flex flex-col gap-4">
      <div>
        <h2 id="published-courses-heading" className="text-heading-md font-semibold text-ink">
          Published courses
        </h2>
        <p className="pt-1 text-ui-md text-ink-muted">
          Hide a course to take it off the catalogue while enrolled learners carry on, or remove
          access to block enrolled learners too. Progress and certificates are always kept, and
          either can be undone.
        </p>
      </div>
      <form
        role="search"
        className="flex max-w-md gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          changeView({ search: searchText })
        }}
      >
        <Label htmlFor="published-course-search" className="sr-only">
          Search published courses
        </Label>
        <Input
          id="published-course-search"
          type="search"
          placeholder="Search by title"
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
        />
        <Button type="submit" variant="secondary" size="icon" aria-label="Search">
          <Search aria-hidden className="size-4" />
        </Button>
      </form>
      <Tabs value={tab} onValueChange={(value) => changeView({ tab: value as ListTab })}>
        <TabsList className="overflow-x-auto">
          {TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value} className="whitespace-nowrap">
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {list.isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </div>
      ) : list.isError || !list.data ? (
        <ErrorState title="We could not load courses" error={list.error} onRetry={() => void list.refetch()} />
      ) : !list.data.items.length ? (
        <EmptyState
          title="Nothing here"
          description={EMPTY_COPY[tab]}
          icon={<BookOpen aria-hidden strokeWidth={1.5} />}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Learners</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.data.items.map((course) => (
                <TableRow key={course.id}>
                  <TableCell className="max-w-80">
                    {course.takedown ? (
                      <span className="font-semibold wrap-break-word text-ink">{course.title}</span>
                    ) : (
                      <Link
                        to={`/courses/${course.slug}`}
                        className="font-semibold wrap-break-word text-ink hover:text-brand hover:underline"
                      >
                        {course.title}
                      </Link>
                    )}
                    <p className="text-label-sm text-ink-muted">
                      {course.owner ? `By ${course.owner.name}` : 'Managed by the UOP team'} · Published{' '}
                      {formatDate(course.publishedAt)}
                    </p>
                  </TableCell>
                  <TableCell className="text-ink-muted">{course.enrolledCount}</TableCell>
                  <TableCell className="max-w-72">
                    {course.takedown ? (
                      <div className="flex flex-col gap-1">
                        <TakedownBadge kind={course.takedown.kind} />
                        <p className="text-label-sm wrap-break-word text-ink-muted">{course.takedown.reason}</p>
                        <p className="text-label-xs text-ink-muted">
                          {course.takedown.by ? `${course.takedown.by.name}, ` : ''}
                          {formatDate(course.takedown.at)}
                        </p>
                      </div>
                    ) : (
                      <Badge variant="success" size="sm">
                        Live
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button variant="secondary" size="sm" onClick={() => setActing({ course, action: 'takedown' })}>
                        {course.takedown ? 'Change' : 'Take down'}
                      </Button>
                      {course.takedown ? (
                        <Button size="sm" onClick={() => setActing({ course, action: 'restore' })}>
                          Restore
                        </Button>
                      ) : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination
            page={page}
            pageCount={Math.ceil(list.data.total / list.data.pageSize)}
            onPageChange={(next) => changeView({ page: next })}
            className="self-center"
          />
        </div>
      )}

      {acting?.action === 'takedown' ? (
        <TakedownDialog key={acting.course.id} course={acting.course} onClose={() => setActing(null)} />
      ) : null}
      {acting?.action === 'restore' ? (
        <RestoreDialog key={acting.course.id} course={acting.course} onClose={() => setActing(null)} />
      ) : null}
    </section>
  )
}

const KINDS: { value: CourseTakedownKind; label: string; description: string }[] = [
  {
    value: 'hidden',
    label: 'Hide',
    description: 'Off the catalogue and closed to new learners. Enrolled learners keep access.',
  },
  {
    value: 'access_removed',
    label: 'Remove access',
    description:
      'Enrolled learners are blocked too and get one email saying the course is no longer available. Their progress and certificates are kept.',
  },
]

function TakedownDialog({ course, onClose }: { course: AdminCourse; onClose: () => void }) {
  const takeDown = useTakeDownCourse()
  const [kind, setKind] = useState<CourseTakedownKind>(course.takedown?.kind ?? 'hidden')
  const [reason, setReason] = useState(course.takedown?.reason ?? '')
  const [reasonError, setReasonError] = useState<string>()
  const emailsLearners = kind === 'access_removed' && course.takedown?.kind !== 'access_removed'

  const confirm = async () => {
    if (!reason.trim()) {
      setReasonError('Give a reason for the record.')
      return
    }
    try {
      await takeDown.mutateAsync({ id: course.id, kind, reason: reason.trim() })
      toast.success(kind === 'hidden' ? 'Course hidden.' : 'Access removed. Enrolled learners have been emailed.')
      onClose()
    } catch (error) {
      const message = isApiError(error) ? error.fieldErrors?.reason : undefined
      if (message) setReasonError(message)
      else toast.error(errorMessage(error, 'We could not take the course down. Please try again.'))
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !takeDown.isPending) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Take down "{course.title}"</DialogTitle>
          <DialogDescription>
            Nothing is deleted, and you can restore the course later.
          </DialogDescription>
        </DialogHeader>
        <RadioGroup
          value={kind}
          onValueChange={(value) => setKind(value as CourseTakedownKind)}
          aria-label="How to take the course down"
          className="flex flex-col gap-3"
        >
          {KINDS.map((option) => (
            <div key={option.value} className="flex items-start gap-3">
              <RadioGroupItem value={option.value} id={`takedown-${option.value}`} className="mt-0.5" />
              <Label htmlFor={`takedown-${option.value}`} className="flex flex-col gap-0.5 font-normal">
                <span className="text-ui-md font-semibold text-ink">{option.label}</span>
                <span className="text-label-sm text-ink-muted">{option.description}</span>
              </Label>
            </div>
          ))}
        </RadioGroup>
        <Field label="Reason" required error={reasonError} hint="For the UOP team's records. Learners and the expert do not see it.">
          {(props) => (
            <Textarea
              rows={3}
              maxLength={COURSE_LIMITS.noteMaxLength}
              value={reason}
              onChange={(event) => {
                setReason(event.target.value)
                setReasonError(undefined)
              }}
              {...props}
            />
          )}
        </Field>
        {emailsLearners && course.enrolledCount > 0 ? (
          <p className="text-label-sm text-ink">
            {course.enrolledCount} enrolled {course.enrolledCount === 1 ? 'learner' : 'learners'} will be emailed.
          </p>
        ) : null}
        <DialogFooter>
          <Button variant="secondary" disabled={takeDown.isPending} onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            isLoading={takeDown.isPending}
            disabled={takeDown.isPending}
            onClick={() => void confirm()}
          >
            {kind === 'hidden' ? 'Hide course' : 'Remove access'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function RestoreDialog({ course, onClose }: { course: AdminCourse; onClose: () => void }) {
  const restore = useRestoreCourse()
  const [note, setNote] = useState('')

  const confirm = async () => {
    try {
      await restore.mutateAsync({ id: course.id, ...(note.trim() ? { reason: note.trim() } : {}) })
      toast.success('Course restored. It is back in the catalogue.')
      onClose()
    } catch (error) {
      toast.error(errorMessage(error, 'We could not restore the course. Please try again.'))
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !restore.isPending) onClose()
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Restore "{course.title}"?</DialogTitle>
          <DialogDescription>
            The course goes back in the catalogue and enrolled learners can continue where they left
            off. Learners are not emailed.
          </DialogDescription>
        </DialogHeader>
        <Field label="Note" hint="Optional. For the UOP team's records.">
          {(props) => (
            <Textarea
              rows={3}
              maxLength={COURSE_LIMITS.noteMaxLength}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              {...props}
            />
          )}
        </Field>
        <DialogFooter>
          <Button variant="secondary" disabled={restore.isPending} onClick={onClose}>
            Cancel
          </Button>
          <Button isLoading={restore.isPending} disabled={restore.isPending} onClick={() => void confirm()}>
            Restore course
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
