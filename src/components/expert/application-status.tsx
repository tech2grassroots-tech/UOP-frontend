import type { ExpertApplicationStatus } from '@/api/types'
import { Badge, type BadgeProps } from '@/components/ui'

/** Plain-language status names, shared by the applicant and admin screens. */
export const EXPERT_STATUS_LABEL: Record<ExpertApplicationStatus, string> = {
  submitted: 'Waiting for review',
  changes_requested: 'Changes requested',
  approved: 'Approved',
  rejected: 'Not approved',
  withdrawn: 'Withdrawn',
  expired: 'Expired',
}

const VARIANT: Record<ExpertApplicationStatus, BadgeProps['variant']> = {
  submitted: 'trend',
  changes_requested: 'danger',
  approved: 'success',
  rejected: 'neutral',
  withdrawn: 'neutral',
  expired: 'neutral',
}

export function ExpertStatusBadge({ status }: { status: ExpertApplicationStatus }) {
  return (
    <Badge variant={VARIANT[status]} size="sm">
      {EXPERT_STATUS_LABEL[status]}
    </Badge>
  )
}
