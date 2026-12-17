
import axios, { type AxiosError } from 'axios'
import { supabase } from '@/lib/supabase'

/** Shape every failed request is normalised to before it reaches the UI. */
export interface ApiError {
  status: number
  message: string
  fieldErrors?: Record<string, string>
}

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 20_000,
})

/** Attach the current Supabase access token to backend requests. */
http.interceptors.request.use(async (config) => {
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`
  } else {
    delete config.headers.Authorization
  }

  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; errors?: Record<string, string> }>) => {
    const status = error.response?.status ?? 0

    const apiError: ApiError = {
      status,
      message:
        error.response?.data?.message ??
        (status === 0
          ? 'Network error. Check your connection and try again.'
          : error.message),
      fieldErrors: error.response?.data?.errors,
    }

    return Promise.reject(apiError)
  },
)

export function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    'message' in error
  )
}

/**
 * Readable message for any rejected request. The interceptor rejects with a
 * plain `ApiError` object, not an `Error`, so `instanceof Error` misses it.
 */
export function errorMessage(error: unknown, fallback: string): string {
  if (isApiError(error) && error.message) return error.message
  if (error instanceof Error && error.message) return error.message
  return fallback
}
