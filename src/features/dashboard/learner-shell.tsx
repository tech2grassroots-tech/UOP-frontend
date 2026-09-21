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

/**
 * Sidebar + content frame for every signed-in learner screen.
 * Sidebar is 219px and the content column is capped at 997px, matching the
 * Edited-screens layout. Below `lg` the sidebar is hidden and content runs
 * full width.
 */
export function LearnerShell({ children }: { children: React.ReactNode }) {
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
      <main className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
        <div className="mx-auto max-w-[933px]">{children}</div>
      </main>
    </div>
  )
}
