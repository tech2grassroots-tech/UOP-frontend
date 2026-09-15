import { Search } from 'lucide-react'
import { forwardRef } from 'react'
import { Input, type InputProps } from './input'

/** Search field - Design System §5, "Search" column. */
export const SearchInput = forwardRef<HTMLInputElement, InputProps>(function SearchInput(
  { placeholder = 'Search...', ...props },
  ref,
) {
  return (
    <Input
      ref={ref}
      type="search"
      placeholder={placeholder}
      startIcon={<Search aria-hidden className="size-4" strokeWidth={1.5} />}
      {...props}
    />
  )
})
