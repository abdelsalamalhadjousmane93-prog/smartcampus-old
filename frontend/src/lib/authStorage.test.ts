import { describe, expect, it } from 'vitest'
import { clearSession, loadSession, saveSession } from './authStorage'
import type { Session } from './authStorage'

const user = { id: 1, firstName: 'Student', lastName: 'Demo', email: 'student@usms.ac.ma', role: 'STUDENT' as const, active: true }

describe('authStorage', () => {
  it('returns null when nothing is stored', () => {
    expect(loadSession()).toBeNull()
  })

  it('restores a valid session', () => {
    const session: Session = { token: 'jwt', user, expiresAt: Date.now() + 60_000 }
    saveSession(session)
    expect(loadSession()).toEqual(session)
  })

  it('drops an expired session', () => {
    saveSession({ token: 'jwt', user, expiresAt: Date.now() - 1 })
    expect(loadSession()).toBeNull()
    expect(localStorage.getItem('smartcampus.session')).toBeNull()
  })

  it('ignores corrupted data', () => {
    localStorage.setItem('smartcampus.session', '{not json')
    expect(loadSession()).toBeNull()
  })

  it('clears the session', () => {
    saveSession({ token: 'jwt', user, expiresAt: Date.now() + 60_000 })
    clearSession()
    expect(loadSession()).toBeNull()
  })
})
