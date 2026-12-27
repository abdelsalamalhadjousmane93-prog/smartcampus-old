import axios from 'axios'
import { getToken } from '../lib/authStorage'

/** Shared HTTP client. In development Vite proxies /api to the backend; in production Nginx does. */
export const http = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

let unauthorizedHandler: (() => void) | null = null

/** Registers the callback executed when an authenticated request is rejected with 401. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler
}

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401 && getToken()) {
      unauthorizedHandler?.()
    }
    return Promise.reject(error)
  },
)
