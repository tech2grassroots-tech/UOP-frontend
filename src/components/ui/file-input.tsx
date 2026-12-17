import { FileUp, Loader2 } from 'lucide-react'
import { forwardRef } from 'react'
import { cn } from '@/lib/cn'
import { fieldBaseClass, fieldInvalidClass } from './input'

export interface FileInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange' | 'size'> {
  /** Called with the chosen file, or null when the picker is cancelled. */
  onFileSelect: (file: File | null) => void
  /** Name of the file already chosen or uploaded, shown in the field. */
  fileName?: string
  /** Shown while the file uploads; the field is disabled meanwhile. */
  isUploading?: boolean
  /** Button text, e.g. "Choose PDF". */
  buttonLabel?: string
  invalid?: boolean
}

/**
 * A file picker that looks like the other fields. The native input stays in
 * the page (visually hidden), so keyboard focus, labels and screen readers
 * work as usual. Wrap it in `Field` like any other control.
 */
export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(function FileInput(
  { className, onFileSelect, fileName, isUploading, buttonLabel = 'Choose file', invalid, disabled, ...props },
  ref,
) {
  const isDisabled = disabled || isUploading
  return (
    <label
      className={cn(
        fieldBaseClass,
        'flex min-h-[38px] cursor-pointer items-center gap-3 py-1.5',
        'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-brand',
        invalid && fieldInvalidClass,
        isDisabled && 'cursor-not-allowed bg-surface-subtle text-ink-muted',
        className,
      )}
    >
      <input
        ref={ref}
        type="file"
        className="sr-only"
        disabled={isDisabled}
        aria-invalid={invalid || undefined}
        onChange={(event) => {
          onFileSelect(event.target.files?.[0] ?? null)
          // Clear so choosing the same file again still fires a change.
          event.target.value = ''
        }}
        {...props}
      />
      <span className="flex shrink-0 items-center gap-1.5 rounded-xs bg-surface-subtle px-2.5 py-1 text-label-sm font-semibold text-ink">
        {isUploading ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : (
          <FileUp aria-hidden className="size-4" />
        )}
        {isUploading ? 'Uploading' : buttonLabel}
      </span>
      <span className={cn('min-w-0 truncate', fileName ? 'text-ink' : 'text-ink-muted')}>
        {fileName ?? 'No file chosen'}
      </span>
    </label>
  )
})
