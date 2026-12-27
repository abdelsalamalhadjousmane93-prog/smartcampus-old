import type { User } from '../types/api'

const STORAGE_KEY = 'smartcampus.session'

export interface Session {
  token: string
  user: User
  /** Expiration time in milliseconds since the epoch. */
  expiresAt: number
}

/** Returns the stored session, or null when absent, corrupted or expired. */
export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return null
    }
    const session = JSON.parse(raw) as Session
    if (!session.token || !session.user || session.expiresAt <= Date.now()) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

export function saveSession(session: Session): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } catch {
    // storage unavailable: the session only lives in memory
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore storage errors
  }
}

export function getToken(): string | null {
  return loadSession()?.token ?? null
}
