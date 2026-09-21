import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/**
 * tailwind-merge only knows Tailwind's stock scales. Our theme adds custom
 * colour, font-size and spacing names in `src/styles/index.css`, and without
 * registering them here `twMerge` treats e.g. `text-on-brand` and `text-ui-md`
 * as the same class group and silently drops one of them.
 *
 * Keep these lists in sync with the @theme block.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        'brand',
        'brand-secondary',
        'brand-tint',
        'brand-dark',
        'brand-subtle',
        'ink',
        'ink-muted',
        'on-brand',
        'on-dark-muted',
        'surface',
        'surface-subtle',
        'avatar',
        'danger',
        'danger-dark',
        'danger-tint',
        'success',
        'success-tint',
        'course-surface',
        'course-icon',
      ],
      text: [
        'heading-2xl',
        'heading-xl',
        'heading-lg',
        'heading-md',
        'body-md',
        'ui-md',
        'nav',
        'label-sm',
        'label-xs',
        'heading-page',
        'heading-section',
        'body-lg',
      ],
    },
  },
})

/**
 * Merge Tailwind class names, letting later classes win over earlier ones.
 * Use this in every component that accepts a `className` prop.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
