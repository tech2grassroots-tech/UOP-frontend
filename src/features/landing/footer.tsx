import { Link } from 'react-router-dom'

const links = [
  { label: 'Privacy', href: '#' },
  { label: 'Terms', href: '#' },
  { label: 'Support', href: '#' },
]

export function LandingFooter() {
  return (
    <footer className="bg-brand-dark text-on-brand">
      <div className="mx-auto flex max-w-[1060px] flex-col items-start gap-5 px-4 py-8 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:py-10 lg:px-0">
        <Link to="/" className="flex items-center gap-2">
          <img src="/landing/logo.svg" alt="" className="size-5 brightness-0 invert" />
          <span className="text-[15px] font-bold">UOP Academy</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2" aria-label="Footer">
          {links.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="rounded-sm text-[13px] text-on-dark-muted transition-colors hover:text-on-brand active:text-on-brand/80"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <p className="text-[12px] text-on-dark-muted sm:text-[13px]">
          © {new Date().getFullYear()} University of Purpose. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
