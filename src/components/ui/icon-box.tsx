import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'

/** Rounded icon container - Design System §8 ("Icon box"). */
const iconBoxVariants = cva('inline-flex shrink-0 items-center justify-center rounded-sm', {
  variants: {
    tone: {
      brand: 'bg-brand text-on-brand',
      dark: 'bg-brand-dark text-on-dark-muted',
      danger: 'bg-danger-tint text-danger-dark',
      course: 'bg-course-surface text-course-icon',
      subtle: 'bg-surface-subtle text-ink-muted',
      onDark: 'bg-white/10 text-white',
    },
    size: {
      sm: 'size-10 [&_svg]:size-5',
      md: 'size-[46px] [&_svg]:size-6',
    },
  },
  defaultVariants: { tone: 'brand', size: 'md' },
})

export interface IconBoxProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof iconBoxVariants> {}

export function IconBox({ className, tone, size, ...props }: IconBoxProps) {
  return <span className={cn(iconBoxVariants({ tone, size }), className)} {...props} />
}
