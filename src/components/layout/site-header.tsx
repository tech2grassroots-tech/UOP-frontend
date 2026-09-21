import { Bell, GraduationCap, LayoutGrid } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { Button } from '@/components/ui/button'
import { SearchInput } from '@/components/ui/search-input'

export interface SiteHeaderLink {
  label: string
  to: string
}

export interface SiteHeaderProps extends React.HTMLAttributes<HTMLElement> {
  links?: SiteHeaderLink[]
  showSearch?: boolean
  onSearch?: (value: string) => void
  onProfileClick?: () => void
  profileLabel?: string
}

const DEFAULT_LINKS: SiteHeaderLink[] = [
  { label: 'Explore', to: '/courses' },
  { label: 'Academies', to: '/academies' },
  { label: 'Resources', to: '/resources' },
]

/**
 * Full-width marketing and catalogue header, 60px tall, as drawn on the
 * Edited-screens page. The signed-in app shell uses `Topbar` + `Sidebar`
 * instead; this one is for pages that run full width.
 */
export function SiteHeader({
  links = DEFAULT_LINKS,
  showSearch = true,
  onSearch,
  onProfileClick,
  profileLabel = 'Profile',
  className,
  ...props
}: SiteHeaderProps) {
  return (
    <header
      className={cn('border-b border-border bg-surface', className)}
      {...props}
    >
      <div className="mx-auto flex h-15 max-w-[1217px] items-center gap-6 px-6">
        <NavLink to="/" className="flex shrink-0 items-center gap-2">
          <GraduationCap aria-hidden className="size-5 text-brand" />
          <span className="text-[15px] font-bold text-ink">UOP Portal</span>
        </NavLink>

        {showSearch ? (
          <SearchInput
            aria-label="Search courses"
            placeholder="Search courses..."
            className="hidden h-[33px] w-[219px] md:flex"
            onChange={(event) => onSearch?.(event.target.value)}
          />
        ) : null}

        <nav aria-label="Main" className="ml-auto hidden items-center gap-7 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'border-b-2 pb-0.5 text-ui-md font-medium transition-colors',
                  isActive
                    ? 'border-brand text-brand'
                    : 'border-transparent text-ink-muted hover:text-ink',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3 lg:ml-0">
          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell aria-hidden strokeWidth={1.5} />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Apps">
            <LayoutGrid aria-hidden strokeWidth={1.5} />
          </Button>
          <Button size="sm" className="h-8 px-4 text-nav" onClick={onProfileClick}>
            {profileLabel}
          </Button>
        </div>
      </div>
    </header>
  )
}
