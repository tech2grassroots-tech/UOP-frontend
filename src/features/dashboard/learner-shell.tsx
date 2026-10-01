import {
  Award,
  BookOpen,
  GraduationCap,
  LayoutGrid,
  LifeBuoy,
  Settings,
  ShoppingBag,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Sidebar, type NavItem } from '@/components/layout'
import { cn } from '@/lib/cn'
import { toast } from '@/components/ui'

const NAV: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutGrid, end: true },
  { label: 'My Learning', to: '/my-learning', icon: BookOpen },
  { label: 'Programs', to: '/programs', icon: GraduationCap },
  { label: 'Certificates', to: '/certificates', icon: Award },
  { label: 'Marketplace', to: '/marketplace', icon: ShoppingBag },
  { label: 'Settings', to: '/settings', icon: Settings },
]

const FOOTER_NAV: NavItem[] = [{ label: 'Help Center', to: '/help', icon: LifeBuoy }]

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
 * Sidebar + content frame for every signed-in learner screen.
 * Sidebar is 219px and the content column is capped at 933px, matching the
 * Edited-screens layout. Below `lg` the sidebar is hidden and content runs
 * full width.
 */
export function LearnerShell({ children, aside, contentClassName }: LearnerShellProps) {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-dvh bg-surface">
      <Sidebar
        className="hidden w-[219px] px-2.5 py-4 lg:flex"
        items={NAV}
        footerItems={FOOTER_NAV}
        cta={{ label: 'Upgrade to Pro', onClick: () => navigate('/pricing') }}
        onLogout={() => toast('Signed out')}
      />
      {aside ? (
        <div className="flex min-w-0 flex-1 flex-col xl:flex-row">
          <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
          <aside className="w-full shrink-0 border-border px-4 py-6 md:px-8 xl:w-[372px] xl:border-l xl:py-8">
            {aside}
          </aside>
        </div>
      ) : (
        <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
          <div className={cn('mx-auto', contentClassName ?? 'max-w-[933px]')}>{children}</div>
        </main>
      )}
    </div>
  )
}
