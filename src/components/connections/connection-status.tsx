import type { ConnectionStatus } from '@/api/types'
import { Badge, type BadgeProps } from '@/components/ui'

export const CONNECTION_STATUS_LABEL: Record<ConnectionStatus, string> = {
  pending: 'Waiting for an answer',
  accepted: 'Connected',
  declined: 'Declined',
  cancelled: 'Cancelled',
  removed: 'Removed',
}

const VARIANT: Record<ConnectionStatus, BadgeProps['variant']> = {
  pending: 'trend',
  accepted: 'success',
  declined: 'neutral',
  cancelled: 'neutral',
  removed: 'neutral',
}

export function ConnectionStatusBadge({ status }: { status: ConnectionStatus }) {
  return (
    <Badge variant={VARIANT[status]} size="sm">
      {CONNECTION_STATUS_LABEL[status]}
    </Badge>
  )
}
