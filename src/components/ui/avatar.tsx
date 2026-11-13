import * as AvatarPrimitive from '@radix-ui/react-avatar'
import { cva, type VariantProps } from 'class-variance-authority'
import { User } from 'lucide-react'
import { forwardRef } from 'react'
import { cn } from '@/lib/cn'

/** Avatar - Design System §8. */
const avatarVariants = cva(
  'relative flex shrink-0 overflow-hidden rounded-full bg-avatar text-on-dark-muted',
  {
    variants: {
      size: {
        sm: 'size-8 [&_svg]:size-[14px]',
        md: 'size-10 [&_svg]:size-4',
        lg: 'size-16 [&_svg]:size-[26px]',
        xl: 'size-20 [&_svg]:size-[30px]',
      },
    },
    defaultVariants: { size: 'md' },
  },
)

export interface AvatarProps
  extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>,
    VariantProps<typeof avatarVariants> {
  src?: string
  /** Falls back to initials when provided, otherwise a person glyph. */
  name?: string
}

export const Avatar = forwardRef<React.ComponentRef<typeof AvatarPrimitive.Root>, AvatarProps>(
  function Avatar({ className, size, src, name, ...props }, ref) {
    const initials = name
      ?.split(' ')
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase()

    return (
      <AvatarPrimitive.Root ref={ref} className={cn(avatarVariants({ size }), className)} {...props}>
        {src ? (
          <AvatarPrimitive.Image src={src} alt={name ?? ''} className="size-full object-cover" />
        ) : null}
        <AvatarPrimitive.Fallback
          delayMs={src ? 300 : 0}
          className="flex size-full items-center justify-center text-label-sm font-semibold"
        >
          {initials || <User aria-hidden strokeWidth={1.5} />}
        </AvatarPrimitive.Fallback>
      </AvatarPrimitive.Root>
    )
  },
)

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Faces beyond this count collapse into a "+n" chip. */
  max?: number
}

export function AvatarGroup({ max = 4, className, children, ...props }: AvatarGroupProps) {
  const faces = Array.isArray(children) ? children : [children]
  const visible = faces.slice(0, max)
  const overflow = faces.length - visible.length

  return (
    <div className={cn('flex items-center', className)} {...props}>
      {visible.map((face, index) => (
        <span key={index} className="-ml-2 rounded-full ring-2 ring-surface first:ml-0">
          {face}
        </span>
      ))}
      {overflow > 0 ? (
        <span className="-ml-2 flex size-8 items-center justify-center rounded-full bg-surface-subtle text-label-xs font-semibold text-ink-muted ring-2 ring-surface">
          +{overflow}
        </span>
      ) : null}
    </div>
  )
}
