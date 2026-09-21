import * as ProgressPrimitive from '@radix-ui/react-progress'
import { forwardRef } from 'react'
import { cn } from '@/lib/cn'

export interface ProgressProps
  extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  /** 0-100 */
  value?: number
  showValue?: boolean
  label?: string
  /**
   * `className` styles the wrapper (label row + track), which is what callers
   * usually want to size or lay out. Use `trackClassName` to style the bar.
   */
  trackClassName?: string
}

/** Linear progress bar - used for course and module completion. */
export const Progress = forwardRef<
  React.ComponentRef<typeof ProgressPrimitive.Root>,
  ProgressProps
>(function Progress(
  { className, trackClassName, value = 0, showValue, label, ...props },
  ref,
) {
  const clamped = Math.min(100, Math.max(0, value))

  return (
    <div className={cn('flex w-full flex-col gap-1', className)}>
      {label || showValue ? (
        <div className="flex items-center justify-between text-label-sm">
          {label ? <span className="text-ink-muted">{label}</span> : <span />}
          {showValue ? <span className="font-semibold text-ink">{Math.round(clamped)}%</span> : null}
        </div>
      ) : null}
      <ProgressPrimitive.Root
        ref={ref}
        value={clamped}
        className={cn('h-2 w-full overflow-hidden rounded-full bg-avatar', trackClassName)}
        {...props}
      >
        <ProgressPrimitive.Indicator
          className="h-full rounded-full bg-brand transition-[width] duration-300"
          style={{ width: `${clamped}%` }}
        />
      </ProgressPrimitive.Root>
    </div>
  )
})

export interface ProgressRingProps {
  /** 0-100 */
  value: number
  size?: number
  strokeWidth?: number
  className?: string
  children?: React.ReactNode
}

/** Circular progress - used on course cards and the dashboard. */
export function ProgressRing({
  value,
  size = 64,
  strokeWidth = 6,
  className,
  children,
}: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, value))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', className)}
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className="fill-none stroke-avatar"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (clamped / 100) * circumference}
          className="fill-none stroke-brand transition-[stroke-dashoffset] duration-300"
        />
      </svg>
      <span className="absolute text-label-sm font-semibold text-ink">
        {children ?? `${Math.round(clamped)}%`}
      </span>
    </div>
  )
}
