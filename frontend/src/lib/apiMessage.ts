import { errorMessageKey, parseApiError } from '../api/errors'
import type { TranslationKey } from '../i18n/en'

/** Translation key of the message to show for a failed API call. */
export function apiMessageKey(error: unknown): TranslationKey {
  return errorMessageKey(parseApiError(error).code)
}
