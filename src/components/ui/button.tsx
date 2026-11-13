import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { forwardRef } from 'react'
import { cn } from '@/lib/cn'
import { Spinner } from './spinner'

/**
 * Button - Design System §4.
 *
 * Hover / active states follow Foundations + Landing Figma:
 * primary darkens on hover, secondary fills brand-subtle, brand shifts to brand-secondary.
 *
 * The design file's "Action / sm" button is this component with
 * `variant="secondary" size="sm"`.
 */
const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm font-semibold whitespace-nowrap ' +
    'transition-[color,background-color,border-color,opacity,transform] duration-150 ease-out ' +
    'select-none disabled:pointer-events-none disabled:opacity-45 ' +
    'active:scale-[0.98] ' +
    '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_img]:pointer-events-none [&_img]:shrink-0',
  {
    variants: {
      variant: {
        /** Figma primary / Profile / Join Now — ink fill */
        primary:
          'bg-ink text-on-brand hover:bg-ink/85 active:bg-ink/75 ' +
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
        /** Outline brand — Syllabus / secondary actions */
        secondary:
          'border border-brand-secondary text-brand-secondary bg-transparent ' +
          'hover:bg-brand-subtle hover:border-brand-secondary active:bg-brand-tint/50 ' +
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
        /** Solid brand blue — marketing accents */
        brand:
          'bg-brand text-on-brand hover:bg-brand-secondary active:bg-brand-secondary/90 ' +
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
        destructive:
          'bg-danger text-white hover:bg-danger-dark active:bg-danger-dark/90 ' +
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger',
        link:
          'text-brand-secondary underline-offset-4 hover:text-brand hover:underline active:text-brand-secondary/80',
        ghost:
          'text-ink-muted hover:bg-surface-subtle hover:text-ink active:bg-border/50',
        /** White fill on dark surfaces — Start Learning */
        inverse:
          'bg-surface text-ink hover:bg-surface/90 active:bg-surface/80 ' +
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-brand',
        /** Ghost outline on dark — Talk to an advisor */
        'on-dark':
          'border border-white/25 text-on-brand bg-transparent ' +
          'hover:bg-white/10 hover:border-white/40 active:bg-white/15',
      },
      size: {
        sm: 'px-[13px] py-[5px] text-label-sm [&_svg]:size-4 [&_img]:size-4',
        md: 'px-4 py-[10px] text-ui-md [&_svg]:size-[18px] [&_img]:size-[18px]',
        lg: 'px-5 py-3 text-ui-md rounded-[10px] [&_svg]:size-4 [&_img]:size-4',
        icon: 'size-[30px] p-0 [&_svg]:size-[18px] [&_img]:size-[18px]',
      },
      fullWidth: {
        true: 'w-full',
      },
    },
    compoundVariants: [
      { variant: 'link', size: 'sm', class: 'p-0 active:scale-100' },
      { variant: 'link', size: 'md', class: 'p-0 text-label-sm active:scale-100' },
      { variant: 'link', size: 'lg', class: 'p-0 active:scale-100' },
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
      type={asChild ? undefined : ((props.type as 'button' | 'submit' | 'reset' | undefined) ?? 'button')}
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
