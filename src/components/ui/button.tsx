import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { forwardRef } from 'react'
import { cn } from '@/lib/cn'
import { Spinner } from './spinner'

/**
 * Button - Design System §4.
 *
 * The design file's "Action / sm" button is this component with
 * `variant="secondary" size="sm"`.
 */
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-sm font-semibold whitespace-nowrap ' +
    'transition-colors select-none disabled:pointer-events-none disabled:opacity-45 ' +
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-ink text-on-brand hover:bg-ink/90',
        secondary:
          'border border-brand-secondary text-brand-secondary bg-transparent hover:bg-brand-subtle',
        destructive: 'bg-danger text-white hover:bg-danger-dark',
        link: 'text-brand-secondary underline-offset-4 hover:underline',
        ghost: 'text-ink-muted hover:bg-surface-subtle',
      },
      size: {
        sm: 'px-[13px] py-[5px] text-label-sm [&_svg]:size-4',
        md: 'px-4 py-[10px] text-ui-md [&_svg]:size-[18px]',
        icon: 'p-1 [&_svg]:size-[18px]',
      },
      fullWidth: {
        true: 'w-full',
      },
    },
    compoundVariants: [
      // The link button is text only - it carries no box padding in the design.
      { variant: 'link', size: 'sm', class: 'p-0' },
      { variant: 'link', size: 'md', class: 'p-0 text-label-sm' },
    ],
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Render as the single child element instead of a <button> (e.g. a router Link). */
  asChild?: boolean
  /** Shows a spinner and blocks interaction while an action is in flight. */
  isLoading?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, fullWidth, asChild = false, isLoading = false, children, disabled, ...props },
  ref,
) {
  const Comp = asChild ? Slot : 'button'

  return (
    <Comp
      ref={ref}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      disabled={disabled ?? isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {isLoading ? (
        <>
          <Spinner size="sm" />
          {children}
        </>
      ) : (
        children
      )}
    </Comp>
  )
})

export { buttonVariants }
