import { useMemo } from 'react'
import { useI18n } from '../../i18n/useI18n'

/** Short weekday names, Monday first, in the current language. */
export function useWeekdayLabels(): string[] {
  const { language } = useI18n()
  return useMemo(() => {
    const formatter = new Intl.DateTimeFormat(language, { weekday: 'short' })
    // 2024-01-01 was a Monday
    return Array.from({ length: 7 }, (_, index) => formatter.format(new Date(2024, 0, 1 + index)))
  }, [language])
}
