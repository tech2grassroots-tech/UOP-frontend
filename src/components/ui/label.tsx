import * as LabelPrimitive from '@radix-ui/react-label'
import { forwardRef } from 'react'
import { cn } from '@/lib/cn'

export const Label = forwardRef<
  React.ComponentRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & { disabled?: boolean }
>(function Label({ className, disabled, ...props }, ref) {
  return (
    <LabelPrimitive.Root
      ref={ref}
      className={cn(
        'text-label-sm font-medium',
        disabled ? 'text-ink-muted' : 'text-ink',
        className,
      )}
      {...props}
    />
  )
})
