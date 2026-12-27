import { useEffect } from 'react'
import { useI18n } from '../i18n/useI18n'
import type { TranslationKey } from '../i18n/en'

/** Sets the document title from a translation key and keeps it in sync with the language. */
export function usePageTitle(key: TranslationKey): void {
  const { t } = useI18n()
  const title = t(key)
  useEffect(() => {
    document.title = title
  }, [title])
}
