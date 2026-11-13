import { forwardRef } from 'react'
import { cn } from '@/lib/cn'
import { fieldBaseClass, fieldInvalidClass } from './input'

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, invalid, rows = 4, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(fieldBaseClass, 'py-2 resize-y', invalid && fieldInvalidClass, className)}
      {...props}
    />
  )
})
