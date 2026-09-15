import { Check } from 'lucide-react'
import { Fragment } from 'react'
import { cn } from '@/lib/cn'

export interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  steps: string[]
  /** Zero-based index of the step in progress. */
  current: number
}

/** Horizontal step indicator for multi-step flows (sign-up, expert application). */
export function Stepper({ steps, current, className, ...props }: StepperProps) {
  return (
    <div className={cn('flex items-center', className)} {...props}>
      {steps.map((step, index) => {
        const done = index < current
        const active = index === current

        return (
          <Fragment key={step}>
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-full border text-label-sm font-semibold',
                  done && 'border-brand bg-brand text-on-brand',
                  active && 'border-brand bg-brand-subtle text-brand',
                  !done && !active && 'border-border bg-surface text-ink-muted',
                )}
              >
                {done ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : index + 1}
              </span>
              <span
                className={cn(
                  'hidden text-nav font-medium sm:block',
                  active ? 'text-ink' : 'text-ink-muted',
                )}
              >
                {step}
              </span>
            </div>
            {index < steps.length - 1 ? (
              <span className={cn('mx-3 h-px flex-1', done ? 'bg-brand' : 'bg-border')} />
            ) : null}
          </Fragment>
        )
      })}
    </div>
  )
}
