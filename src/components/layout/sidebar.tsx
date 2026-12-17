import { NavLink, useLocation } from 'react-router-dom'
import { LogOut, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  /** Match the route exactly instead of by prefix. */
  end?: boolean
  /** Other paths (and the pages under them) that also highlight this item, e.g. with `end`. */
  alsoActiveOn?: string[]
}

const isUnder = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`)

export interface SidebarProps {
  items: NavItem[]
  footerItems?: NavItem[]
  /** Replaces the lettered logo tile with a user photo - Design System §9. */
  profile?: { name: string; subtitle?: string; avatarUrl?: string }
  cta?: { label: string; onClick?: () => void }
  /** Optional control between the logo and the menu, e.g. the workspace switcher. */
  header?: React.ReactNode
  onLogout?: () => void
  /** Called after selecting a route, e.g. to dismiss a mobile navigation drawer. */
  onNavigate?: () => void
  className?: string
}

const itemClass =
  'flex h-9 items-center gap-2.5 rounded-sm border border-transparent px-3 text-nav font-medium transition-colors'

/** Sidebar navigation - Design System §9. Fixed 280px on desktop. */
export function Sidebar({
  items,
  footerItems = [],
  profile,
  cta,
  header,
  onLogout,
  onNavigate,
  className,
}: SidebarProps) {
  const { pathname } = useLocation()
  return (
    <aside
      className={cn(
        'flex w-[280px] shrink-0 flex-col border-r border-border bg-surface px-4 py-8',
        className,
      )}
    >
      <div className="flex items-center gap-2 px-3">
        {profile?.avatarUrl || profile ? (
          <Avatar size="lg" name={profile?.name} src={profile?.avatarUrl} />
        ) : (
          <span className="flex size-8 items-center justify-center rounded-xs bg-ink text-label-sm font-bold text-white">
            U
          </span>
        )}
        <div className="min-w-0">
          <p className="text-nav leading-tight font-bold text-balance text-ink">
            {profile?.name ?? 'University of Purpose'}
          </p>
          <p className="pt-0.5 text-label-xs text-ink-muted">
            {profile?.subtitle ?? 'Career-Focused Learning'}
          </p>
        </div>
      </div>

      {header ? <div className="mt-6">{header}</div> : null}

      <nav className={cn('flex flex-col gap-2', header ? 'mt-4' : 'mt-8')} aria-label="Main">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                itemClass,
                isActive || item.alsoActiveOn?.some((base) => isUnder(pathname, base))
                  ? 'border-brand bg-brand-subtle text-brand'
                  : 'text-ink-muted hover:bg-surface-subtle',
              )
            }
          >
            <item.icon aria-hidden className="size-[18px] shrink-0" strokeWidth={1.75} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-2 pt-8">
        {cta ? (
          <Button fullWidth onClick={cta.onClick} className="text-nav">
            {cta.label}
          </Button>
        ) : null}

        {footerItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(itemClass, isActive ? 'text-brand' : 'text-ink-muted hover:bg-surface-subtle')
            }
          >
            <item.icon aria-hidden className="size-[18px] shrink-0" strokeWidth={1.75} />
            {item.label}
          </NavLink>
        ))}

        {onLogout ? (
          <button
            type="button"
            onClick={onLogout}
            className={cn(itemClass, 'text-danger hover:bg-danger-tint/40')}
          >
            <LogOut aria-hidden className="size-[18px] shrink-0" strokeWidth={1.75} />
            Logout
          </button>
        ) : null}
      </div>
    </aside>
  )
}
