/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Root of the UOP API. Unset -> the app runs on mock data. */
  readonly VITE_API_BASE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
