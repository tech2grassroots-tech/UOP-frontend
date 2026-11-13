import { Toaster as SonnerToaster, toast } from 'sonner'

/**
 * Mount once, at the app root. Styling is driven by the design tokens so
 * toasts match cards rather than Sonner's defaults.
 */
export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      toastOptions={{
        classNames: {
          toast:
            'rounded-md! border! border-border! bg-surface! text-ink! shadow-card! font-sans!',
          description: 'text-ink-muted!',
          actionButton: 'bg-ink! text-on-brand!',
          error: 'border-danger-tint! text-danger!',
          success: 'border-success-tint! text-success!',
        },
      }}
    />
  )
}

export { toast }
