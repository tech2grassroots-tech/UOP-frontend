import axios, { type AxiosError } from 'axios'

/** Shape every failed request is normalised to before it reaches the UI. */
export interface ApiError {
  status: number
  message: string
  /** Field-level messages, when the server returns them. */
  fieldErrors?: Record<string, string>
}

const TOKEN_KEY = 'uop.access_token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 20_000,
})

http.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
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
        (status === 0 ? 'Network error. Check your connection and try again.' : error.message),
      fieldErrors: error.response?.data?.errors,
    }

    if (status === 401) tokenStorage.clear()

    return Promise.reject(apiError)
  },
)

export function isApiError(error: unknown): error is ApiError {
  return typeof error === 'object' && error !== null && 'status' in error && 'message' in error
}
