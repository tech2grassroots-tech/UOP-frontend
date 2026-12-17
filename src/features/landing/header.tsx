import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  toast,
} from '@/components/ui'
import { cn } from '@/lib/cn'
import { useSession } from '@/hooks/use-session'

const nav = [
  { label: 'Explore', href: '#programs', id: 'programs' },
  { label: 'Community', href: '#community', id: 'community' },
  { label: 'Resources', href: '#resources', id: 'resources' },
] as const

type NavId = (typeof nav)[number]['id']

function BellIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden className={className}>
      <path
        d="M10.29 15.74a2.25 2.25 0 0 1-3.59 0M13.49 6A4.5 4.5 0 0 0 4.5 6c0 5.25-2.25 6.75-2.25 6.75h13.5S13.49 11.25 13.49 6Z"
        stroke="currentColor"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function AppsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden className={className}>
      <rect x="2.25" y="2.25" width="3.75" height="3.75" rx="0.75" />
      <rect x="7.5" y="2.25" width="3.75" height="3.75" rx="0.75" />
      <rect x="12.75" y="2.25" width="3" height="3.75" rx="0.75" />
      <rect x="2.25" y="7.5" width="3.75" height="3.75" rx="0.75" />
      <rect x="7.5" y="7.5" width="3.75" height="3.75" rx="0.75" />
      <rect x="12.75" y="7.5" width="3" height="3.75" rx="0.75" />
      <rect x="2.25" y="12.75" width="3.75" height="3" rx="0.75" />
      <rect x="7.5" y="12.75" width="3.75" height="3" rx="0.75" />
      <rect x="12.75" y="12.75" width="3" height="3" rx="0.75" />
    </svg>
  )
}

function MenuIcon({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden className={className}>
      {open ? (
        <path
          d="M4.5 4.5 13.5 13.5M13.5 4.5 4.5 13.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M3 5.25h12M3 9h12M3 12.75h12"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  )
}

export function LandingHeader() {
  const navigate = useNavigate()
  const menuId = useId()
  const [active, setActive] = useState<NavId | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  // `/dashboard` asks signed-out visitors to sign in and then opens it.
  const { isSignedIn } = useSession()
  const accountLabel = isSignedIn ? 'Dashboard' : 'Sign in'

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace('#', '')
      if (hash === 'programs' || hash === 'community' || hash === 'resources') {
        setActive(hash)
      } else if (!hash) {
        setActive(null)
      }
    }
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  useEffect(() => {
    const elements = nav
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el))

    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target.id) {
          setActive(visible.target.id as NavId)
        }
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: [0.15, 0.35, 0.55] },
    )

    elements.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    const onResize = () => {
      if (window.matchMedia('(min-width: 768px)').matches) setMobileOpen(false)
    }
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  const goTo = (id: NavId) => {
    setActive(id)
    setMobileOpen(false)
    window.location.hash = id
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface">
      <div className="mx-auto flex h-14 max-w-[1060px] items-center justify-between gap-3 px-4 sm:h-[61px] sm:px-6 lg:px-0">
        <Link
          to="/"
          onClick={() => {
            setActive(null)
            setMobileOpen(false)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className="flex min-w-0 items-center gap-2 rounded-sm transition-opacity hover:opacity-80 active:opacity-70"
        >
          <img src="/landing/logo.svg" alt="" className="size-[22px] shrink-0" />
          <span className="truncate text-[15px] font-bold leading-[22.5px] text-ink">UOP Academy</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {nav.map((item) => {
            const isActive = active === item.id
            return (
              <a
                key={item.label}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActive(item.id)}
                className={cn(
                  'border-b-2 py-4 text-[14px] font-medium leading-[21px] transition-[color,border-color] duration-200 ease-out',
                  isActive
                    ? 'border-brand text-brand'
                    : 'border-transparent text-ink-muted hover:border-brand/40 hover:text-ink active:border-brand active:text-brand',
                )}
              >
                {item.label}
              </a>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
                <BellIcon className="size-[18px]" />
                <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-brand" aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[min(18rem,calc(100vw-2rem))]">
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="flex-col items-start gap-0.5 text-ink"
                onSelect={() => toast.success('Cohort reminder saved')}
              >
                <span className="font-semibold">May cohort opens soon</span>
                <span className="text-label-xs text-ink-muted">2 hours ago</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                className="flex-col items-start gap-0.5 text-ink"
                onSelect={() => toast('Application draft saved')}
              >
                <span className="font-semibold">Your application draft is ready</span>
                <span className="text-label-xs text-ink-muted">Yesterday</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="justify-center text-brand-secondary"
                onSelect={() => toast('Opened notification center')}
              >
                View all
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Apps">
                <AppsIcon className="size-[18px]" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[min(14rem,calc(100vw-2rem))]">
              <DropdownMenuLabel>Quick links</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => goTo('programs')}>Flagship programs</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => goTo('community')}>Community</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => goTo('resources')}>Resources</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => navigate('/ui')}>Component kit</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button asChild variant="primary" size="sm" className="hidden sm:inline-flex">
            <Link to="/dashboard">{accountLabel}</Link>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls={menuId}
            onClick={() => setMobileOpen((open) => !open)}
          >
            <MenuIcon open={mobileOpen} className="size-[18px]" />
          </Button>
        </div>
      </div>

      {mobileOpen
        ? createPortal(
            <div
              id={menuId}
              className="fixed inset-0 z-[100] flex flex-col bg-surface md:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
            >
              <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border px-4 sm:h-[61px] sm:px-6">
                <Link
                  to="/"
                  onClick={() => {
                    setActive(null)
                    setMobileOpen(false)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className="flex items-center gap-2"
                >
                  <img src="/landing/logo.svg" alt="" className="size-[22px]" />
                  <span className="text-[15px] font-bold text-ink">UOP Academy</span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Close menu"
                  onClick={() => setMobileOpen(false)}
                >
                  <MenuIcon open className="size-[18px]" />
                </Button>
              </div>

              <nav
                className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto px-6 py-8"
                aria-label="Mobile primary"
              >
                <div className="flex flex-col gap-1">
                  {nav.map((item, index) => {
                    const isActive = active === item.id
                    return (
                      <a
                        key={item.label}
                        href={item.href}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => goTo(item.id)}
                        className={cn(
                          'rounded-md px-2 py-4 text-[28px] font-bold tracking-[-0.02em] transition-colors duration-200',
                          isActive
                            ? 'text-brand'
                            : 'text-ink hover:text-brand active:text-brand-secondary',
                        )}
                        style={{
                          animation: `landingMenuIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both`,
                          animationDelay: `${80 + index * 60}ms`,
                        }}
                      >
                        {item.label}
                      </a>
                    )
                  })}
                </div>

                <div
                  className="flex flex-col gap-3 pb-4 pt-8"
                  style={{
                    animation: 'landingMenuIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both',
                    animationDelay: '280ms',
                  }}
                >
                  <Button asChild variant="primary" size="lg" fullWidth>
                    <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                      {accountLabel}
                    </Link>
                  </Button>
                  <Button
                    variant="secondary"
                    size="lg"
                    fullWidth
                    onClick={() => {
                      setMobileOpen(false)
                      navigate('/ui')
                    }}
                  >
                    Component kit
                  </Button>
                </div>
              </nav>
            </div>,
            document.body,
          )
        : null}
    </header>
  )
}
