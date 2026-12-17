import { createContext, useContext } from 'react'
import type { CourseMedia } from '@/api/types'

export interface EditorContextValue {
  courseId: string
  readOnly: boolean
  /** Errors the API returned, keyed by form path. */
  serverErrors: Record<string, string>
  /** Called when items move or are removed, because the API's paths no longer match. */
  clearServerErrors: () => void
  media: CourseMedia[]
  addMedia: (media: CourseMedia) => void
}

export const EditorContext = createContext<EditorContextValue | null>(null)

export function useEditor() {
  const value = useContext(EditorContext)
  if (!value) throw new Error('Course editor sections must be inside EditorContext.')
  return value
}
