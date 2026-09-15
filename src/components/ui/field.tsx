import { useId } from 'react'
import { cn } from '@/lib/cn'
import { Label } from './label'

export interface FieldProps {
  label?: React.ReactNode
  /** Helper text shown under the control when there is no error. */
  hint?: React.ReactNode
  /** When set, the field renders in its error state and shows this message. */
  error?: string
  required?: boolean
  disabled?: boolean
  className?: string
  /**
   * Receives the ids the control must wire up so the label and message are
   * announced by screen readers.
   */
  children: (props: {
    id: string
    invalid: boolean
    disabled?: boolean
    'aria-describedby'?: string
  }) => React.ReactNode
}

/**
 * Label + control + message, laid out with the 4px gap from Design System §5.
 * Every form control on the platform should be wrapped in this so error and
 * hint handling is identical everywhere.
 */
export function Field({
  label,
  hint,
  error,
  required,
  disabled,
  className,
  children,
}: FieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  const invalid = Boolean(error)
  const message = error ?? hint

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {label ? (
        <Label htmlFor={id} disabled={disabled}>
          {label}
          {required ? (
            <span className="text-danger" aria-hidden>
              {' '}
              *
            </span>
          ) : null}
        </Label>
      ) : null}

      {children({
        id,
        invalid,
        disabled,
        'aria-describedby': message ? messageId : undefined,
      })}

      {message ? (
        <p
          id={messageId}
          role={invalid ? 'alert' : undefined}
          className={cn('text-label-sm font-normal', invalid ? 'text-danger' : 'text-ink-muted')}
        >
          {message}
        </p>
      ) : null}
    </div>
  )
}
