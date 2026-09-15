import { Eye, EyeOff } from 'lucide-react'
import { forwardRef, useState } from 'react'
import { Input, type InputProps } from './input'

/**
 * Password field with a show/hide toggle.
 * Not a separate component in Figma - it is the §5 text input plus the
 * reveal affordance the sign-up and reset screens need.
 */
export const PasswordInput = forwardRef<HTMLInputElement, InputProps>(function PasswordInput(
  props,
  ref,
) {
  const [visible, setVisible] = useState(false)

  return (
    <Input
      ref={ref}
      type={visible ? 'text' : 'password'}
      endIcon={
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          className="text-ink-muted hover:text-ink"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? (
            <EyeOff aria-hidden className="size-4" strokeWidth={1.5} />
          ) : (
            <Eye aria-hidden className="size-4" strokeWidth={1.5} />
          )}
        </button>
      }
      {...props}
    />
  )
})
