import type { CourseDraftStatus, CourseSubmissionStatus, CourseTakedownKind } from '@/api/types'
import { Badge, type BadgeProps } from '@/components/ui'

const DRAFT: Record<CourseDraftStatus, { label: string; variant: BadgeProps['variant'] }> = {
  editing: { label: 'Draft', variant: 'neutral' },
  submitted: { label: 'Waiting for review', variant: 'trend' },
  changes_requested: { label: 'Changes requested', variant: 'danger' },
}

/**
 * Where an expert's course stands: published or not, and the state of its
 * working copy. A published course with edits shows both.
 */
export function CourseAuthoringStatus({
  published,
  draftStatus,
  takedown,
}: {
  published: boolean
  draftStatus?: CourseDraftStatus | null
  takedown?: CourseTakedownKind
}) {
  const draft = draftStatus ? DRAFT[draftStatus] : null
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {takedown ? <TakedownBadge kind={takedown} /> : null}
      {published && !takedown ? (
        <Badge variant="success" size="sm">
          Published
        </Badge>
      ) : null}
      {draft ? (
        <Badge variant={draft.variant} size="sm">
          {published && draftStatus === 'editing' ? 'Unsent edits' : draft.label}
        </Badge>
      ) : null}
    </span>
  )
}

/** Plain-language names for a review, shared by the admin screens. */
export const SUBMISSION_STATUS_LABEL: Record<CourseSubmissionStatus, string> = {
  pending: 'Waiting for review',
  approved: 'Approved',
  changes_requested: 'Changes requested',
}

const SUBMISSION_VARIANT: Record<CourseSubmissionStatus, BadgeProps['variant']> = {
  pending: 'trend',
  approved: 'success',
  changes_requested: 'danger',
}

export function CourseSubmissionBadge({ status }: { status: CourseSubmissionStatus }) {
  return (
    <Badge variant={SUBMISSION_VARIANT[status]} size="sm">
      {SUBMISSION_STATUS_LABEL[status]}
    </Badge>
  )
}

export const TAKEDOWN_LABEL: Record<CourseTakedownKind, string> = {
  hidden: 'Hidden by UOP',
  access_removed: 'Access removed by UOP',
}

export function TakedownBadge({ kind }: { kind: CourseTakedownKind }) {
  return (
    <Badge variant="danger" size="sm">
      {TAKEDOWN_LABEL[kind]}
    </Badge>
  )
}