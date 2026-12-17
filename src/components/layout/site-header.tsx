import { GraduationCap, Menu } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { cn } from '@/lib/cn'
import { useSession } from '@/hooks/use-session'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui'
import { SearchInput } from '@/components/ui/search-input'

export interface SiteHeaderLink {
  label: string
  to: string
}

export interface SiteHeaderProps extends React.HTMLAttributes<HTMLElement> {
  links?: SiteHeaderLink[]
  showSearch?: boolean
  onSearch?: (value: string) => void
  /** Overrides the default account link, which goes to the dashboard. */
  onProfileClick?: () => void
  /** Defaults to "Dashboard" when signed in and "Sign in" otherwise. */
  profileLabel?: string
}

/**
 * Only routes that exist. Academies and Resources are drawn in the design and
 * are added here once their screens are built.
 */
const DEFAULT_LINKS: SiteHeaderLink[] = [
  { label: 'Explore', to: '/courses' },
  { label: 'Academies', to: '/academies' },
  { label: 'Marketplace', to: '/marketplace' },
  { label: 'Experts', to: '/experts' },
]

/**
 * Full-width marketing and catalogue header, 60px tall, as drawn on the
 * Edited-screens page. The signed-in app shell uses `Topbar` + `Sidebar`
 * instead; this one is for pages that run full width.
 *
 * The account button links to `/dashboard`. Signed-out visitors meet the
 * sign-in screen there and come back to the dashboard once signed in.
 */
export function SiteHeader({
  links = DEFAULT_LINKS,
  showSearch = true,
  onSearch,
  onProfileClick,
  profileLabel,
  className,
  ...props
}: SiteHeaderProps) {
  const { isSignedIn } = useSession()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const label = profileLabel ?? (isSignedIn ? 'Dashboard' : 'Sign in')
  const accountClassName = 'h-8 px-4 text-nav'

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
          // Submitting opens the catalogue with the search applied.
          <form
            role="search"
            className="hidden md:block"
            onSubmit={(event) => {
              event.preventDefault()
              const value = new FormData(event.currentTarget).get('q')
              const q = typeof value === 'string' ? value.trim() : ''
              setMobileMenuOpen(false)
              navigate(q ? `/courses?q=${encodeURIComponent(q)}` : '/courses')
            }}
          >
            <SearchInput
              name="q"
              aria-label="Search courses"
              placeholder="Search courses..."
              maxLength={200}
              className="h-[33px] w-[219px]"
              onChange={(event) => onSearch?.(event.target.value)}
            />
          </form>
        ) : null}

        {links.length ? (
          <nav aria-label="Main" className="ml-auto hidden items-center gap-7 lg:flex">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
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
        ) : null}

        <div className={cn('ml-auto flex items-center gap-3', links.length ? 'lg:ml-0' : null)}>
          {onProfileClick ? (
            <Button
              size="sm"
              className={accountClassName}
              onClick={() => {
                setMobileMenuOpen(false)
                onProfileClick()
              }}
            >
              {label}
            </Button>
          ) : (
            <Button asChild size="sm" className={accountClassName}>
              <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                {label}
              </Link>
            </Button>
          )}
          {links.length ? (
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open navigation menu"
              aria-haspopup="dialog"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu aria-hidden />
            </Button>
          ) : null}
        </div>
      </div>
      <Dialog open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <DialogContent
          className="top-0 bottom-0 left-0 h-dvh w-[min(20rem,calc(100vw-2rem))] max-w-none translate-x-0 translate-y-0 rounded-none p-6 lg:hidden"
          aria-describedby="site-mobile-navigation-description"
        >
          <DialogTitle className="sr-only">Main navigation</DialogTitle>
          <DialogDescription id="site-mobile-navigation-description" className="sr-only">
            Browse public pages or open your account.
          </DialogDescription>
          <nav aria-label="Mobile main" className="mt-8 flex flex-col gap-2">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-sm px-3 py-3 text-nav font-medium transition-colors',
                    isActive ? 'bg-brand-subtle text-brand' : 'text-ink-muted hover:bg-surface-subtle',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-sm px-3 py-3 text-nav font-medium text-ink-muted transition-colors hover:bg-surface-subtle"
            >
              {label}
            </Link>
          </nav>
        </DialogContent>
      </Dialog>
    </header>
  )
}
