import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/cn'

const alertVariants = cva('flex gap-3 rounded-md border p-4', {
  variants: {
    variant: {
      info: 'border-brand-tint bg-brand-subtle text-ink',
      success: 'border-success-tint bg-success-tint/60 text-ink',
      danger: 'border-danger-tint bg-danger-tint/60 text-ink',
    },
  },
  defaultVariants: { variant: 'info' },
})

const icons = {
  info: Info,
  success: CheckCircle2,
  danger: AlertTriangle,
} as const

const iconTones = {
  info: 'text-brand-secondary',
  success: 'text-success',
  danger: 'text-danger',
} as const

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
    VariantProps<typeof alertVariants> {
  title?: React.ReactNode
}

export function Alert({ className, variant = 'info', title, children, ...props }: AlertProps) {
  const Icon = icons[variant ?? 'info']

  return (
    <div role="alert" className={cn(alertVariants({ variant }), className)} {...props}>
      <Icon aria-hidden className={cn('mt-0.5 size-5 shrink-0', iconTones[variant ?? 'info'])} />
      <div className="flex flex-col gap-1">
        {title ? <p className="text-label-sm font-semibold">{title}</p> : null}
        {children ? <div className="text-body-md text-ink-muted">{children}</div> : null}
      </div>
    </div>
  )
}
