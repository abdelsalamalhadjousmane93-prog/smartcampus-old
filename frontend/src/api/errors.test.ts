import { AxiosError } from 'axios'
import { describe, expect, it } from 'vitest'
import { errorMessageKey, parseApiError } from './errors'

function apiFailure(status: number, code: string) {
  return new AxiosError('failure', 'ERR_BAD_REQUEST', undefined, undefined, {
    status,
    statusText: '',
    headers: {},
    config: { headers: {} } as never,
    data: { status, code, message: 'x', path: '/api/x', timestamp: '', fieldErrors: [] },
  })
}

describe('parseApiError', () => {
  it('reads the code returned by the backend', () => {
    expect(parseApiError(apiFailure(401, 'INVALID_CREDENTIALS')).code).toBe('INVALID_CREDENTIALS')
  })

  it('reports a network error when there is no response', () => {
    expect(parseApiError(new AxiosError('Network Error')).code).toBe('NETWORK')
  })

  it('falls back to UNKNOWN for other errors', () => {
    expect(parseApiError(new Error('boom')).code).toBe('UNKNOWN')
  })
})

describe('errorMessageKey', () => {
  it('maps a known code to its translation key', () => {
    expect(errorMessageKey('ACCOUNT_LOCKED')).toBe('error.ACCOUNT_LOCKED')
  })

  it('falls back to the generic message for an unknown code', () => {
    expect(errorMessageKey('SOMETHING_NEW')).toBe('error.UNKNOWN')
  })
})
