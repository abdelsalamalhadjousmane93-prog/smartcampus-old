import { Globe } from 'lucide-react'
import { useI18n } from '../../i18n/useI18n'
import type { Language } from '../../i18n/context'
import { cn } from '../../lib/cn'

const options: Language[] = ['fr', 'en']

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useI18n()
  return (
    <div role="group" aria-label={t('nav.language')} className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
      <Globe className="ml-1.5 h-4 w-4 text-slate-500" aria-hidden="true" />
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => setLanguage(option)}
          aria-pressed={language === option}
          className={cn(
            'rounded-md px-2.5 py-1 font-heading text-xs font-semibold uppercase transition-colors',
            language === option ? 'bg-navy-900 text-white' : 'text-navy-800 hover:bg-navy-50',
          )}
        >
          {option}
        </button>
      ))}
    </div>
  )
}
