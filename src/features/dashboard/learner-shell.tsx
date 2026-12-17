import {
  Award,
  BookOpen,
  Briefcase,
  ClipboardCheck,
  FileSearch,
  FolderKanban,
  GraduationCap,
  LayoutGrid,
  Menu,
  NotebookPen,
  Sparkles,
  Store,
  UserRound,
  Users,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import type { Role } from '@/api/types'
import { Sidebar, type NavItem } from '@/components/layout'
import { cn } from '@/lib/cn'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  toast,
} from '@/components/ui'
import { useRoles } from '@/hooks/use-roles'
import { useSession } from '@/hooks/use-session'
import { useState } from 'react'

/**
 * The sidebar shows one workspace at a time: what a learner, an expert or an
 * admin does. People with more than one role switch between them at the top
 * of the sidebar. The workspace follows the page: `/teach` is Expert, `/admin`
 * is Admin and everything else is Learner, so nothing needs remembering.
 */
type Workspace = Role

/**
 * Only screens that exist. My Learning, Programs, Settings, Help
 * Center and the Upgrade to Pro call to action are drawn in the design but
 * have no screen yet, so they are left out until they do.
 */
const LEARNER_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutGrid, end: true },
  { label: 'My Profile', to: '/profile', icon: UserRound },
  { label: 'My Skills', to: '/skills', icon: Sparkles },
  { label: 'Certificates', to: '/certificates', icon: Award },
  { label: 'My Projects', to: '/projects', icon: FolderKanban },
  // Marketplace applications. Browsing the marketplace itself is public, from the site header.
  { label: 'My applications', to: '/marketplace/applications', icon: Briefcase },
  { label: 'Connections', to: '/connections', icon: Users },
]

/** Shown once the profile has loaded, to anyone who is not an expert yet. */
const BECOME_EXPERT_NAV: NavItem = {
  label: 'Become an expert',
  to: '/become-an-expert',
  icon: GraduationCap,
}

const EXPERT_NAV: NavItem[] = [
  // `end` so it stays off on /teach/connections; the course editor still counts as My courses.
  { label: 'My courses', to: '/teach', icon: NotebookPen, end: true, alsoActiveOn: ['/teach/courses'] },
  { label: 'Connections', to: '/teach/connections', icon: Users },
]

/** The routes check the role again, and so does the API. */
const ADMIN_NAV: NavItem[] = [
  { label: 'Expert applications', to: '/admin/expert-applications', icon: ClipboardCheck },
  { label: 'Course reviews', to: '/admin/course-submissions', icon: FileSearch },
  { label: 'Published courses', to: '/admin/courses', icon: BookOpen },
  { label: 'Marketplace', to: '/admin/marketplace', icon: Store },
]

const WORKSPACES: { value: Workspace; label: string; home: string }[] = [
  { value: 'learner', label: 'Learner', home: '/dashboard' },
  { value: 'expert', label: 'Expert', home: '/teach' },
  { value: 'admin', label: 'Admin', home: '/admin/expert-applications' },
]

const startsWith = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`)

function workspaceFor(pathname: string): Workspace {
  if (startsWith(pathname, '/admin')) return 'admin'
  if (startsWith(pathname, '/teach')) return 'expert'
  return 'learner'
}

/** Learner | Expert | Admin, listing only the roles the person holds. */
function WorkspaceSwitcher({
  current,
  roles,
  onNavigate,
}: {
  current: Workspace
  roles: Role[]
  onNavigate?: () => void
}) {
  const available = WORKSPACES.filter((workspace) => roles.includes(workspace.value))
  return (
    <nav aria-label="Workspace" className="flex rounded-sm border border-border p-0.5">
      {available.map((workspace) => {
        const active = workspace.value === current
        return (
          <Link
            key={workspace.value}
            to={workspace.home}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex-1 rounded-xs px-2 py-1.5 text-center text-label-sm font-medium transition-colors',
              active ? 'bg-brand-subtle text-brand' : 'text-ink-muted hover:bg-surface-subtle',
            )}
          >
            {workspace.label}
          </Link>
        )
      })}
    </nav>
  )
}

export interface LearnerShellProps {
  children: React.ReactNode
  /**
   * Optional right rail, e.g. the lesson player's course curriculum. When it
   * is present the content column stops being capped and the rail sits beside
   * it from `xl` up, stacking underneath on anything narrower.
   */
  aside?: React.ReactNode
  /** Tailwind width class for the content column. Ignored when `aside` is set. */
  contentClassName?: string
}

/**
 * Sidebar + content frame for every signed-in screen: learner, expert and admin.
 * Sidebar is 219px and the content column is capped at 933px, matching the
 * Edited-screens layout. Below `lg` the sidebar is hidden and content runs
 * full width.
 */
export function LearnerShell({ children, aside, contentClassName }: LearnerShellProps) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { signOut } = useSession()
  const { roles, hasRole } = useRoles()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const workspace = workspaceFor(pathname)

  const items =
    workspace === 'admin'
      ? ADMIN_NAV
      : workspace === 'expert'
        ? EXPERT_NAV
        : [...LEARNER_NAV, ...(roles.length && !hasRole('expert') ? [BECOME_EXPERT_NAV] : [])]

  // Every account is a learner, so a switch is only worth showing with a second role.
  const switcher =
    hasRole('expert') || hasRole('admin') ? (
      <WorkspaceSwitcher
        current={workspace}
        roles={roles}
        onNavigate={() => setMobileMenuOpen(false)}
      />
    ) : undefined

  const logOut = async () => {
    try {
      await signOut()
      navigate('/', { replace: true })
      toast.success('You have been signed out.')
    } catch {
      toast.error('We could not sign you out. Check your connection and try again.')
    }
  }

  return (
    <div className="flex min-h-dvh bg-surface">
      <Sidebar
        className="hidden w-[219px] px-2.5 py-4 lg:flex"
        items={items}
        header={switcher}
        onLogout={() => void logOut()}
      />
      {aside ? (
        <div className="flex min-w-0 flex-1 flex-col xl:flex-row">
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-4 lg:hidden">
            <Link to="/dashboard" className="text-nav font-bold text-ink">University of Purpose</Link>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open navigation menu"
              aria-haspopup="dialog"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu aria-hidden />
            </Button>
          </div>
          <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
          <aside className="w-full shrink-0 border-border px-4 py-6 md:px-8 xl:w-[372px] xl:border-l xl:py-8">
            {aside}
          </aside>
        </div>
      ) : (
        <div className="min-w-0 flex-1">
          <div className="flex h-14 items-center justify-between border-b border-border px-4 lg:hidden">
            <Link to="/dashboard" className="text-nav font-bold text-ink">University of Purpose</Link>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open navigation menu"
              aria-haspopup="dialog"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu aria-hidden />
            </Button>
          </div>
          <main className="px-4 py-6 md:px-8 md:py-8">
            <div className={cn('mx-auto', contentClassName ?? 'max-w-[933px]')}>{children}</div>
          </main>
        </div>
      )}
      <Dialog open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <DialogContent
          className="top-0 left-0 h-dvh w-[min(20rem,calc(100vw-2rem))] max-w-none translate-x-0 translate-y-0 rounded-none p-0 lg:hidden"
          aria-describedby="mobile-navigation-description"
        >
          <DialogTitle className="sr-only">Navigation menu</DialogTitle>
          <DialogDescription id="mobile-navigation-description" className="sr-only">
            Choose a workspace or page, or sign out.
          </DialogDescription>
          <Sidebar
            className="h-full w-full border-r-0 px-2.5 py-4"
            items={items}
            header={switcher}
            onLogout={() => {
              setMobileMenuOpen(false)
              void logOut()
            }}
            onNavigate={() => setMobileMenuOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
