import { Bell, Grid3x3 } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { SearchInput } from '@/components/ui/search-input'

export interface TopbarProps extends React.HTMLAttributes<HTMLElement> {
  /** Shows the search field from Design System §10 "App (with Search)". */
  showSearch?: boolean
  searchPlaceholder?: string
  onSearch?: (value: string) => void
  user?: { name: string; avatarUrl?: string }
  actions?: React.ReactNode
}

/** Application top bar - Design System §10. */
export function Topbar({
  showSearch = true,
  searchPlaceholder = 'Search...',
  onSearch,
  user,
  actions,
  className,
  children,
  ...props
}: TopbarProps) {
  return (
    <header
      className={cn(
        'flex h-[97px] shrink-0 items-center gap-4 border-b border-border bg-surface px-8',
        className,
      )}
      {...props}
    >
      <div className="min-w-0 flex-1">{children}</div>

      <div className="flex items-center gap-3">
        {showSearch ? (
          <SearchInput
            className="w-64"
            placeholder={searchPlaceholder}
            onChange={(event) => onSearch?.(event.target.value)}
            aria-label="Search"
          />
        ) : null}

        {actions ?? (
          <>
            <Button variant="ghost" size="icon" aria-label="Notifications">
              <Bell aria-hidden strokeWidth={1.5} />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Apps">
              <Grid3x3 aria-hidden strokeWidth={1.5} />
            </Button>
          </>
        )}

        {user ? <Avatar size="md" name={user.name} src={user.avatarUrl} /> : null}
      </div>
    </header>
  )
}
