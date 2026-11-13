import { cn } from '@/lib/cn'

export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  sidebar?: React.ReactNode
  topbar?: React.ReactNode
}

/**
 * Sidebar + header + scrollable content, matching the 280px / 1000px split
 * used by the desktop screens in the design file.
 */
export function AppShell({ sidebar, topbar, className, children, ...props }: AppShellProps) {
  return (
    <div className={cn('flex min-h-dvh bg-surface-subtle', className)} {...props}>
      {sidebar ? <div className="hidden lg:flex">{sidebar}</div> : null}
      <div className="flex min-w-0 flex-1 flex-col">
        {topbar}
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  )
}
