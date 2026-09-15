import { forwardRef } from 'react'
import { cn } from '@/lib/cn'

/** Base field styling shared by Input, Textarea and Select triggers. */
export const fieldBaseClass =
  'w-full rounded-sm border border-border bg-surface px-3 text-ink text-ui-md ' +
  'placeholder:text-border transition-shadow outline-none ' +
  'disabled:bg-surface-subtle disabled:text-ink-muted disabled:cursor-not-allowed'

export const fieldInvalidClass =
  'border-danger shadow-[0_0_0_3px_rgb(186_26_26_/_0.10)] focus-visible:outline-danger'

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Paints the error border + ring from Design System §5. */
  invalid?: boolean
  /** Rendered inside the field, before the text. */
  startIcon?: React.ReactNode
  /** Rendered inside the field, after the text. */
  endIcon?: React.ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, invalid, startIcon, endIcon, disabled, ...props },
  ref,
) {
  if (!startIcon && !endIcon) {
    return (
      <input
        ref={ref}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className={cn(fieldBaseClass, 'h-[38px]', invalid && fieldInvalidClass, className)}
        {...props}
      />
    )
  }

  return (
    <div
      className={cn(
        fieldBaseClass,
        'flex h-[38px] items-center gap-2 px-3',
        invalid && fieldInvalidClass,
        disabled && 'bg-surface-subtle',
        className,
      )}
    >
      {startIcon ? (
        <span className="flex size-4 shrink-0 items-center justify-center text-border">
          {startIcon}
        </span>
      ) : null}
      <input
        ref={ref}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-border disabled:cursor-not-allowed disabled:text-ink-muted"
        {...props}
      />
      {endIcon ? (
        <span className="flex size-4 shrink-0 items-center justify-center text-border">
          {endIcon}
        </span>
      ) : null}
    </div>
  )
})
