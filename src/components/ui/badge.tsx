import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'

/** Badge / status pill - Design System §7. */
const badgeVariants = cva('inline-flex w-fit items-center gap-1 whitespace-nowrap font-semibold', {
  variants: {
    variant: {
      brand: 'bg-brand text-on-brand',
      dark: 'bg-brand-dark text-on-brand',
      success: 'bg-success-tint text-success',
      danger: 'bg-danger-tint text-danger-dark',
      trend: 'bg-brand-tint/50 text-brand-secondary',
      trendOnDark: 'bg-white/10 text-white/80',
      neutral: 'bg-surface-subtle text-ink-muted',
    },
    size: {
      sm: 'px-2 py-0.5 text-label-xs',
      md: 'px-2 py-1 text-label-sm',
    },
    shape: {
      pill: 'rounded-full',
      square: 'rounded-xs',
    },
  },
  defaultVariants: { variant: 'brand', size: 'md', shape: 'pill' },
})

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, size, shape, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, size, shape }), className)} {...props} />
}

export { badgeVariants }
