import axios from 'axios'
import { isTranslationKey } from '../i18n/en'
import type { TranslationKey } from '../i18n/en'
import type { ApiError, FieldViolation } from '../types/api'

export interface ParsedApiError {
  /** Backend error code, or NETWORK / UNKNOWN for failures without an API response. */
  code: string
  status?: number
  fieldErrors: FieldViolation[]
}

export function parseApiError(error: unknown): ParsedApiError {
  if (axios.isAxiosError<ApiError>(error)) {
    if (!error.response) {
      return { code: 'NETWORK', fieldErrors: [] }
    }
    const data = error.response.data
    return {
      code: data?.code ?? 'UNKNOWN',
      status: error.response.status,
      fieldErrors: data?.fieldErrors ?? [],
    }
  }
  return { code: 'UNKNOWN', fieldErrors: [] }
}

/** Translation key of the user-facing message for an API error code. */
export function errorMessageKey(code: string): TranslationKey {
  const key = `error.${code}`
  return isTranslationKey(key) ? key : 'error.UNKNOWN'
}
