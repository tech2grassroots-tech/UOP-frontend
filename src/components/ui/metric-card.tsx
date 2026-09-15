import { TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Badge } from './badge'
import { Card } from './card'
import { IconBox } from './icon-box'
import { Skeleton } from './skeleton'

export interface MetricCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string
  value: React.ReactNode
  icon?: React.ReactNode
  /** e.g. `{ value: '+12%', direction: 'up' }` */
  trend?: { value: string; direction: 'up' | 'down' }
  /** Replaces the trend pill with an attention message - Design System §6 "Alert". */
  alert?: string
  tone?: 'default' | 'dark' | 'alert'
  isLoading?: boolean
}

/** Metric card - Design System §6. */
export function MetricCard({
  label,
  value,
  icon,
  trend,
  alert,
  tone = 'default',
  isLoading = false,
  className,
  ...props
}: MetricCardProps) {
  const dark = tone === 'dark'

  if (isLoading) {
    return (
      <Card className={cn('p-[25px]', className)} {...props}>
        <div className="flex items-center justify-between">
          <Skeleton className="size-[46px] rounded-sm" />
          <Skeleton className="h-[26px] w-16 rounded-full" />
        </div>
        <Skeleton className="mt-4 h-[21px] w-24" />
        <Skeleton className="mt-1 h-[38px] w-32" />
      </Card>
    )
  }

  const TrendIcon = trend?.direction === 'down' ? TrendingDown : TrendingUp

  return (
    <Card tone={dark ? 'dark' : 'default'} className={cn('p-[25px]', className)} {...props}>
      <div className="flex items-start justify-between gap-3">
        {icon ? (
          <IconBox tone={dark ? 'onDark' : tone === 'alert' ? 'danger' : 'brand'}>{icon}</IconBox>
        ) : (
          <span />
        )}

        {alert ? (
          <span className="text-label-sm font-semibold text-danger">{alert}</span>
        ) : trend ? (
          <Badge variant={dark ? 'trendOnDark' : 'trend'}>
            <TrendIcon aria-hidden className="size-[10px]" strokeWidth={3} />
            {trend.value}
          </Badge>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-1">
        <p className={cn('text-ui-md', dark ? 'text-white/80' : 'text-ink-muted')}>{label}</p>
        <p
          className={cn(
            'text-heading-xl font-semibold',
            dark ? 'text-white' : 'text-ink',
          )}
        >
          {value}
        </p>
      </div>
    </Card>
  )
}
